"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { differenceInCalendarDays } from "date-fns";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

export type ExpirationRiskItem = {
    id: string;
    name: string;
    category: string;
    expiryDate: string | null;
    daysLeft: number | null;
    riskScore: number;
    riskLevel: "Low" | "Medium" | "High" | "Critical";
    suggestion: string;
};

export type ExpirationRiskResult = {
    items: ExpirationRiskItem[];
    highRiskCount: number;
    tips?: string;
};

const CATEGORY_MODIFIERS: Record<string, number> = {
    fruit: 20,
    vegetable: 20,
    dairy: 15,
    meat: 25,
    fish: 25,
    grain: -10,
    packaged: -20,
};

const SUGGESTIONS = {
    Critical: "Use or freeze immediately to avoid waste.",
    High: "Plan a meal in the next 1–2 days.",
    Medium: "Use this item soon or prep it ahead of time.",
    Low: "Keep an eye on it, but no rush yet.",
};

export async function getExpirationRiskData(): Promise<ExpirationRiskResult> {
    const session = await getSession();
    if (!session?.userId) {
        throw new Error("Unauthorized");
    }

    const [inventory, logs] = await Promise.all([
        prisma.inventoryItem.findMany({
            where: { userId: session.userId },
            select: {
                id: true,
                name: true,
                category: true,
                expiryDate: true,
                addedAt: true,
                quantity: true,
            },
        }),
        prisma.consumptionLog.findMany({
            where: { userId: session.userId },
            select: { category: true, loggedAt: true, quantity: true },
        }),
    ]);

    const consumptionFrequency = logs.reduce<Record<string, number>>((acc, log) => {
        const key = log.category?.toLowerCase() || "other";
        acc[key] = (acc[key] || 0) + log.quantity;
        return acc;
    }, {});

    const warmMonths = new Set([3, 4, 5, 6, 7, 8, 9]);
    const now = new Date();
    const isWarmSeason = warmMonths.has(now.getMonth() + 1);

    const items: ExpirationRiskItem[] = inventory.map((item) => {
        const categoryKey = item.category?.toLowerCase() || "other";
        const daysLeft = item.expiryDate ? differenceInCalendarDays(item.expiryDate, now) : null;
        const baseRisk = (() => {
            if (daysLeft === null) return 10;
            if (daysLeft < 0) return 100;
            if (daysLeft <= 2) return 90;
            if (daysLeft <= 5) return 75;
            if (daysLeft <= 10) return 50;
            if (daysLeft <= 20) return 30;
            return 10;
        })();

        const categoryModifier = CATEGORY_MODIFIERS[categoryKey] ?? 0;
        const usage = consumptionFrequency[categoryKey] || 0;
        const consumptionModifier = usage > (item.quantity || 1) * 4 ? -15 : usage === 0 ? 15 : 0;
        const seasonModifier =
            isWarmSeason && ["fruit", "vegetable", "dairy", "meat", "fish"].includes(categoryKey)
                ? 10
                : 0;

        let riskScore = baseRisk + categoryModifier + consumptionModifier + seasonModifier;
        riskScore = Math.max(0, Math.min(100, riskScore));

        const riskLevel =
            riskScore >= 85 ? "Critical" : riskScore >= 60 ? "High" : riskScore >= 30 ? "Medium" : "Low";

        return {
            id: item.id,
            name: item.name,
            category: item.category || "Other",
            expiryDate: item.expiryDate ? item.expiryDate.toISOString() : null,
            daysLeft,
            riskScore,
            riskLevel,
            suggestion: SUGGESTIONS[riskLevel],
        };
    });

    const sorted = items.sort((a, b) => {
        if (b.riskScore !== a.riskScore) return b.riskScore - a.riskScore;
        if (a.daysLeft === null) return 1;
        if (b.daysLeft === null) return -1;
        return a.daysLeft - b.daysLeft;
    });

    const highRiskCount = sorted.filter((item) => item.riskLevel === "High" || item.riskLevel === "Critical").length;

    let tips: string | undefined;
    if (highRiskCount > 0) {
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `
You are an assistant inside Sustainabite. Provide a short friendly paragraph explaining which categories are most at risk and give 3-4 suggestions.
High risk summary: ${sorted
                    .filter((item) => item.riskLevel === "High" || item.riskLevel === "Critical")
                    .map((item) => `${item.name} (${item.category}) - ${item.daysLeft ?? "unknown"} days`)
                    .slice(0, 5)
                    .join("; ")}
`,
            });
            tips = response.text?.trim();
        } catch (error) {
            console.warn("Gemini expiration tips failed", error);
        }
    }

    return {
        items: sorted,
        highRiskCount,
        tips,
    };
}

