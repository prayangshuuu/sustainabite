"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GoogleGenAI } from "@google/genai";
import { subDays, startOfMonth, format } from "date-fns";

const COMMUNITY_WASTE_AVERAGE = {
    weeklyGrams: 800,
    weeklyMoney: 25,
};

const DEFAULT_UNIT_WEIGHTS: Record<string, number> = {
    pcs: 150,
    item: 200,
    kg: 1000,
    g: 1,
    lbs: 453.592,
    l: 1000,
    ml: 1,
};

const DEFAULT_UNIT_COST: Record<string, number> = {
    pcs: 2.5,
    item: 3,
    kg: 10,
    g: 0.01,
    lbs: 4.5,
    l: 5,
    ml: 0.004,
};

const ai = new GoogleGenAI({});

export type WasteSummary = {
    grams: number;
    money: number;
};

export type WasteHistoryPoint = {
    label: string;
    grams: number;
    money: number;
};

export type WasteProjections = {
    hasEnoughHistory: boolean;
    fourWeeks: WasteSummary;
    month: WasteSummary;
};

export type CommunityComparison = {
    userWeeklyGrams: number;
    userWeeklyMoney: number;
    communityWeeklyGrams: number;
    communityWeeklyMoney: number;
    comparisonText: string;
};

export type WasteInsights = {
    summary: string;
    suggestions: string[];
};

export type WasteEstimatorData = {
    userName: string;
    thisWeek: WasteSummary;
    thisMonth: WasteSummary;
    weeklyHistory: WasteHistoryPoint[];
    projections: WasteProjections;
    community: CommunityComparison;
    insights?: WasteInsights;
};

type WasteItem = {
    grams: number;
    money: number;
    expiryDate: Date;
    category?: string | null;
    name: string;
};

export async function getWasteEstimatorData(): Promise<WasteEstimatorData> {
    const session = await getSession();
    if (!session?.userId) {
        throw new Error("Unauthorized");
    }
    return calculateWasteEstimates(session.userId, true);
}

export async function recalcWasteEstimator(): Promise<WasteEstimatorData> {
    const session = await getSession();
    if (!session?.userId) {
        throw new Error("Unauthorized");
    }
    return calculateWasteEstimates(session.userId, true);
}

async function calculateWasteEstimates(userId: string, withInsights: boolean): Promise<WasteEstimatorData> {
    const now = new Date();
    const weekStart = subDays(now, 7);
    const monthStart = startOfMonth(now);

    const [inventory, foodRefs, user] = await Promise.all([
        prisma.inventoryItem.findMany({
            where: { userId },
            select: {
                id: true,
                name: true,
                quantity: true,
                unit: true,
                expiryDate: true,
                category: true,
            },
        }),
        prisma.foodReference.findMany({
            select: { name: true, costPerUnit: true },
        }),
        prisma.user.findUnique({
            where: { id: userId },
            select: { fullName: true },
        }),
    ]);

    if (!user) {
        throw new Error("User not found");
    }

    const costMap = new Map(foodRefs.map((ref) => [ref.name.toLowerCase(), ref.costPerUnit]));

    const wasteItems: WasteItem[] = inventory
        .filter((item) => {
            if (!item.expiryDate) return false;
            return new Date(item.expiryDate) <= now;
        })
        .map((item) => {
            const grams = estimateWeight(item);
            const money = estimateCost(item, costMap);
            return {
                grams,
                money,
                expiryDate: new Date(item.expiryDate),
                category: item.category,
                name: item.name,
            };
        });

    const aggregate = (items: WasteItem[]): WasteSummary => {
        return items.reduce(
            (acc, itm) => {
                acc.grams += itm.grams;
                acc.money += itm.money;
                return acc;
            },
            { grams: 0, money: 0 }
        );
    };

    const thisWeekItems = wasteItems.filter((item) => item.expiryDate >= weekStart);
    const thisMonthItems = wasteItems.filter((item) => item.expiryDate >= monthStart);

    const thisWeek = aggregate(thisWeekItems);
    const thisMonth = aggregate(thisMonthItems);

    const weeklyHistory: WasteHistoryPoint[] = [];
    for (let i = 0; i < 4; i++) {
        const periodEnd = subDays(now, i * 7);
        const periodStart = subDays(periodEnd, 7);
        const label = `${format(periodStart, "MMM d")} - ${format(subDays(periodEnd, 1), "MMM d")}`;
        const items = wasteItems.filter(
            (item) => item.expiryDate >= periodStart && item.expiryDate < periodEnd
        );
        const totals = aggregate(items);
        weeklyHistory.unshift({
            label,
            grams: Math.round(totals.grams),
            money: roundCurrency(totals.money),
        });
    }

    const historyForAvg = weeklyHistory.filter((week) => week.grams > 0 || week.money > 0);
    const hasEnoughHistory = historyForAvg.length >= 2;
    const avgGrams =
        historyForAvg.reduce((sum, week) => sum + week.grams, 0) /
        (historyForAvg.length || 1);
    const avgMoney =
        historyForAvg.reduce((sum, week) => sum + week.money, 0) /
        (historyForAvg.length || 1);

    const projections: WasteProjections = {
        hasEnoughHistory,
        fourWeeks: {
            grams: Math.round(avgGrams * 4),
            money: roundCurrency(avgMoney * 4),
        },
        month: {
            grams: Math.round(avgGrams * (30 / 7)),
            money: roundCurrency(avgMoney * (30 / 7)),
        },
    };

    const community: CommunityComparison = {
        userWeeklyGrams: Math.round(thisWeek.grams),
        userWeeklyMoney: roundCurrency(thisWeek.money),
        communityWeeklyGrams: COMMUNITY_WASTE_AVERAGE.weeklyGrams,
        communityWeeklyMoney: COMMUNITY_WASTE_AVERAGE.weeklyMoney,
        comparisonText:
            thisWeek.grams > COMMUNITY_WASTE_AVERAGE.weeklyGrams
                ? "You’re currently above the community average. Try using ingredients earlier or planning a leftover night."
                : "You’re below the community average. Great job! Keep squeezing more value from your groceries.",
    };

    let insights: WasteInsights | undefined;
    if (withInsights && (thisWeek.grams > 0 || thisMonth.grams > 0)) {
        insights = await generateWasteInsights({
            thisWeek,
            projections,
            community,
            topCategory: findTopCategory(thisWeekItems),
        });
    }

    return {
        userName: user.fullName,
        thisWeek: formatSummary(thisWeek),
        thisMonth: formatSummary(thisMonth),
        weeklyHistory,
        projections,
        community,
        insights,
    };
}

function estimateWeight(item: { quantity: number | null; unit: string | null }): number {
    const quantity = item.quantity ?? 1;
    const unitKey = (item.unit || "item").toLowerCase();
    const base = DEFAULT_UNIT_WEIGHTS[unitKey] ?? DEFAULT_UNIT_WEIGHTS["item"];
    return quantity * base;
}

function estimateCost(
    item: { name: string; quantity: number | null; unit: string | null },
    costMap: Map<string, number>
): number {
    const quantity = item.quantity ?? 1;
    const unitKey = (item.unit || "item").toLowerCase();
    const nameCost = costMap.get(item.name.toLowerCase());
    if (nameCost) {
        return roundCurrency(nameCost * quantity);
    }
    const base = DEFAULT_UNIT_COST[unitKey] ?? DEFAULT_UNIT_COST["item"];
    return roundCurrency(base * quantity);
}

function roundCurrency(value: number): number {
    return Math.round(value * 100) / 100;
}

function formatSummary(summary: WasteSummary): WasteSummary {
    return {
        grams: Math.round(summary.grams),
        money: roundCurrency(summary.money),
    };
}

function findTopCategory(items: WasteItem[]): string | undefined {
    const categoryTotals = new Map<string, number>();
    items.forEach((item) => {
        const key = item.category || "Misc";
        categoryTotals.set(key, (categoryTotals.get(key) || 0) + item.grams);
    });
    const sorted = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0];
}

async function generateWasteInsights({
    thisWeek,
    projections,
    community,
    topCategory,
}: {
    thisWeek: WasteSummary;
    projections: WasteProjections;
    community: CommunityComparison;
    topCategory?: string;
}): Promise<WasteInsights | undefined> {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
You are an assistant inside Sustainabite. You receive numeric estimates of food/money waste and community averages.
Explain the user's situation and give 3-5 practical tips. Respond ONLY in JSON:
{
  "summary": "short paragraph",
  "suggestions": ["tip1", "tip2"]
}

Numbers:
- thisWeekWasteGrams: ${thisWeek.grams}
- thisWeekWasteMoney: ${thisWeek.money}
- projectedFourWeekGrams: ${projections.fourWeeks.grams}
- projectedFourWeekMoney: ${projections.fourWeeks.money}
- projectedMonthGrams: ${projections.month.grams}
- projectedMonthMoney: ${projections.month.money}
- communityWeeklyGrams: ${community.communityWeeklyGrams}
- communityWeeklyMoney: ${community.communityWeeklyMoney}
- userWeeklyGrams: ${community.userWeeklyGrams}
- userWeeklyMoney: ${community.userWeeklyMoney}
- topWasteCategory: ${topCategory || "Unknown"}
`,
        });

        if (!response.text) {
            return undefined;
        }
        const cleaned = response.text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        return {
            summary: parsed.summary || "",
            suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        };
    } catch (error) {
        console.warn("Failed to generate waste insights:", error);
        return undefined;
    }
}

