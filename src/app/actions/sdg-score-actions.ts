"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

export type SdgWeekScores = {
    personal: number;
    waste: number;
    nutrition: number;
    itemsUsed: number;
    itemsWasted: number;
    totalMeals: number;
    healthyMeals: number;
};

export type SdgScoreData = {
    thisWeek: SdgWeekScores;
    lastWeek: SdgWeekScores;
    deltas: {
        personal: number;
        waste: number;
        nutrition: number;
    };
    insights?: string;
    nextSteps?: string[];
};

const HEALTHY_KEYWORDS = ["veg", "veget", "fruit", "salad", "green", "bean"];

export async function getSdgScoreSummaryForUser(userId: string) {
    const base = await computeSdgScores(userId);
    return { personalScore: base.thisWeek.personal };
}

export async function getSdgScoreData(): Promise<SdgScoreData> {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");
    const base = await computeSdgScores(session.userId);
    const insightsData = await generateSdgInsights(base);
    return { ...base, ...insightsData };
}

export async function recalcSdgScoreData() {
    return getSdgScoreData();
}

async function computeSdgScores(userId: string): Promise<{
    thisWeek: SdgWeekScores;
    lastWeek: SdgWeekScores;
    deltas: { personal: number; waste: number; nutrition: number };
}> {
    const [inventory, logs] = await Promise.all([
        prisma.inventoryItem.findMany({
            where: { userId },
            select: { expiryDate: true, addedAt: true },
        }),
        prisma.consumptionLog.findMany({
            where: { userId },
            select: { loggedAt: true, category: true },
        }),
    ]);

    const now = new Date();
    const thisWeekStart = subDays(now, 7);
    const lastWeekStart = subDays(thisWeekStart, 7);

    const thisWeek = calculateWeekScores(inventory, logs, thisWeekStart, now);
    const lastWeek = calculateWeekScores(inventory, logs, lastWeekStart, thisWeekStart);

    const deltas = {
        personal: thisWeek.personal - lastWeek.personal,
        waste: thisWeek.waste - lastWeek.waste,
        nutrition: thisWeek.nutrition - lastWeek.nutrition,
    };

    return { thisWeek, lastWeek, deltas };
}

function calculateWeekScores(
    inventory: { expiryDate: Date | null; addedAt: Date | null }[],
    logs: { loggedAt: Date; category: string | null }[],
    start: Date,
    end: Date
): SdgWeekScores {
    const itemsExpired = inventory.filter(
        (item) => item.expiryDate && item.expiryDate >= start && item.expiryDate < end
    ).length;
    const itemsUsed = logs.filter((log) => log.loggedAt >= start && log.loggedAt < end).length;
    const totalItems = itemsExpired + itemsUsed;
    const wasteRatio = totalItems === 0 ? 0.5 : itemsUsed / totalItems;
    const wasteScore = Math.round(Math.max(0, Math.min(100, wasteRatio * 100)));

    const weekLogs = logs.filter((log) => log.loggedAt >= start && log.loggedAt < end);
    const healthyMeals = weekLogs.filter((log) => {
        const category = log.category?.toLowerCase() || "";
        return HEALTHY_KEYWORDS.some((keyword) => category.includes(keyword));
    }).length;
    const totalMeals = weekLogs.length;
    const healthyRatio = totalMeals === 0 ? 0.5 : healthyMeals / totalMeals;
    const nutritionScore = Math.round(Math.max(0, Math.min(100, healthyRatio * 100)));

    const personal = Math.round((wasteScore + nutritionScore) / 2);

    return {
        personal,
        waste: wasteScore,
        nutrition: nutritionScore,
        itemsUsed,
        itemsWasted: itemsExpired,
        totalMeals,
        healthyMeals,
    };
}

async function generateSdgInsights(base: {
    thisWeek: SdgWeekScores;
    lastWeek: SdgWeekScores;
    deltas: { personal: number; waste: number; nutrition: number };
}) {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
You are an SDG coach inside the Sustainabite app.
Write JSON:
{
  "insights": "paragraph",
  "nextSteps": ["tip1","tip2"]
}

This week scores:
- personal: ${base.thisWeek.personal}
- waste: ${base.thisWeek.waste}
- nutrition: ${base.thisWeek.nutrition}

Last week scores:
- personal: ${base.lastWeek.personal}
- waste: ${base.lastWeek.waste}
- nutrition: ${base.lastWeek.nutrition}

Counts:
- itemsUsed: ${base.thisWeek.itemsUsed}
- itemsWasted: ${base.thisWeek.itemsWasted}
- totalMeals: ${base.thisWeek.totalMeals}
- healthyMeals: ${base.thisWeek.healthyMeals}
`,
        });
        if (!response.text) return {};
        const cleaned = response.text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        return {
            insights: parsed.insights,
            nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : undefined,
        };
    } catch (error) {
        console.warn("Gemini SDG insights failed", error);
        return {};
    }
}

