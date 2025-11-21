"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

const NUTRIENT_MAP: Record<string, string[]> = {
    fiber: ["oat", "whole", "brown rice", "lentil", "bean", "vegetable", "fruit", "leafy"],
    protein: ["lentil", "bean", "egg", "dairy", "chicken", "fish", "meat", "yogurt"],
    fats: ["nut", "seed", "olive", "avocado", "fish"],
    iron: ["spinach", "kale", "lentil", "bean", "red meat"],
    calcium: ["milk", "yogurt", "cheese", "spinach"],
    vitamins: ["carrot", "tomato", "leafy", "citrus", "berry"],
};

const CATEGORY_LABELS: Record<string, string> = {
    fiber: "Fiber-rich foods",
    protein: "Protein sources",
    fats: "Healthy fats",
    iron: "Iron-rich foods",
    calcium: "Calcium sources",
    vitamins: "Colorful fruits & veggies",
};

type NutrientStatus = "Likely Adequate" | "Potentially Low" | "Likely Gap" | "Insufficient Data";

export type NutrientCoverage = {
    category: string;
    coverage: number | null;
    status: NutrientStatus;
    label: string;
};

export type NutrientGapResult = {
    coverage: NutrientCoverage[];
};

export async function getNutrientGapSummaryForUser(userId: string) {
    const base = await analyzeNutrientGapsInternal(userId);
    const potentialGaps = base.coverage.filter((item) => item.status !== "Likely Adequate");
    return { gaps: potentialGaps.map((gap) => gap.category) };
}

export async function analyzeNutrientGaps(): Promise<NutrientGapResult> {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");
    return analyzeNutrientGapsInternal(session.userId);
}

export async function analyzeNutrientGapsWithInsights() {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");
    const result = await analyzeNutrientGapsInternal(session.userId);
    const insights = await generateNutrientInsights(result);
    return { ...result, ...insights };
}

async function analyzeNutrientGapsInternal(userId: string): Promise<NutrientGapResult> {
    const since = subDays(new Date(), 14);
    const logs = await prisma.consumptionLog.findMany({
        where: { userId, loggedAt: { gte: since } },
        select: { itemName: true, category: true },
    });

    const totalMeals = logs.length;
    const coverage: NutrientCoverage[] = Object.keys(NUTRIENT_MAP).map((category) => {
        if (totalMeals < 5) {
            return { category, coverage: null, status: "Insufficient Data", label: CATEGORY_LABELS[category] };
        }
        const keywords = NUTRIENT_MAP[category];

        const hits = logs.filter((log) => {
            const fields = [log.itemName, log.category].join(" ").toLowerCase();
            return keywords.some((keyword) => fields.includes(keyword));
        }).length;

        const ratio = hits / totalMeals;
        let status: NutrientStatus = "Likely Adequate";
        if (ratio < 0.3) status = "Likely Gap";
        else if (ratio < 0.6) status = "Potentially Low";

        return {
            category,
            coverage: ratio,
            status,
            label: CATEGORY_LABELS[category],
        };
    });

    return { coverage };
}

async function generateNutrientInsights(result: NutrientGapResult) {
    try {
        const summary = result.coverage
            .map(
                (entry) =>
                    `${entry.label}: ${entry.status}${
                        entry.coverage != null ? ` (${Math.round(entry.coverage * 100)}%)` : ""
                    }`
            )
            .join("\n");
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
You are a food guidance assistant inside Sustainabite.
Write JSON:
{
  "insights": "paragraph",
  "suggestions": ["bullet","bullet"]
}
Data:
${summary}
`,
        });
        if (!response.text) return {};
        const cleaned = response.text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        return {
            insights: parsed.insights,
            suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : undefined,
        };
    } catch (error) {
        console.warn("Gemini nutrient insight failed", error);
        return {};
    }
}

