"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MEAL_TEMPLATES, INGREDIENT_COSTS } from "@/lib/mealTemplates";
import { addDays } from "date-fns";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

type OptimizeInput = {
    weeklyBudget: number;
    people: number;
    dietaryPreference: "none" | "vegetarian" | "low_meat" | "halal";
};

export type MealPlanMeal = {
    mealType: "Breakfast" | "Lunch" | "Dinner";
    templateId: string;
    name: string;
    ingredients: Array<{ name: string; quantity: number; unit: string; fromInventory: boolean }>;
};

export type MealPlanDay = {
    day: string;
    meals: MealPlanMeal[];
};

export type ShoppingListItem = {
    name: string;
    quantity: number;
    unit: string;
    cost: number;
    category: "grains" | "produce" | "protein" | "other";
};

export type MealOptimizerResult = {
    plan: MealPlanDay[];
    shoppingList: ShoppingListItem[];
    totalCost: number;
    inventoryUsageRatio: number;
    nearExpiryUsed: number;
    explanation?: string;
    tips?: string[];
};

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const CATEGORY_MAP: Record<string, ShoppingListItem["category"]> = {
    rice: "grains",
    pasta: "grains",
    oats: "grains",
    bread: "grains",
    tortilla: "grains",
    lentils: "protein",
    beans: "protein",
    egg: "protein",
    chicken: "protein",
    yogurt: "protein",
    milk: "other",
    banana: "produce",
    berries: "produce",
    tomato: "produce",
    onion: "produce",
    lettuce: "produce",
    "mixed vegetables": "produce",
    "bell pepper": "produce",
    "olive oil": "other",
    "soy sauce": "other",
    granola: "other",
};

const PORTION_MULTIPLIER = {
    Breakfast: 0.8,
    Lunch: 1,
    Dinner: 1.1,
};

export async function optimizeWeeklyMeals(input: OptimizeInput): Promise<MealOptimizerResult> {
    const session = await getSession();
    if (!session?.userId) {
        throw new Error("Unauthorized");
    }

    const inventory = await prisma.inventoryItem.findMany({
        where: { userId: session.userId },
        select: {
            name: true,
            quantity: true,
            unit: true,
            expiryDate: true,
            category: true,
        },
    });

    const plan = buildPlan(inventory, input);
    const { shoppingList, totalCost, inventoryUsageRatio, nearExpiryUsed } = buildShoppingList(plan, inventory);

    let explanation: string | undefined;
    let tips: string[] | undefined;

    try {
        const geminiResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
You are an AI meal planner inside Sustainabite.
Budget: ${input.weeklyBudget}
People: ${input.people}
Dietary preference: ${input.dietaryPreference}
Plan summary: ${plan
                .map(
                    (day) =>
                        `${day.day}: ` +
                        day.meals
                            .map(
                                (meal) =>
                                    `${meal.mealType} - ${meal.name} (uses ${meal.ingredients
                                        .filter((ing) => ing.fromInventory)
                                        .map((i) => i.name)
                                        .join(", ")})`
                            )
                            .join("; ")
                )
                .join(" | ")}
Shopping list cost: ${totalCost}
Inventory usage ratio: ${(inventoryUsageRatio * 100).toFixed(0)}%

Return JSON only:
{
  "summary": "paragraph",
  "tips": ["tip1","tip2","tip3"]
}
            `,
        });
        if (geminiResponse.text) {
            const cleaned = geminiResponse.text.replace(/```json|```/g, "").trim();
            const parsed = JSON.parse(cleaned);
            explanation = parsed.summary;
            tips = Array.isArray(parsed.tips) ? parsed.tips : undefined;
        }
    } catch (error) {
        console.warn("Gemini meal optimization summary failed", error);
    }

    return {
        plan,
        shoppingList,
        totalCost,
        inventoryUsageRatio,
        nearExpiryUsed,
        explanation,
        tips,
    };
}

function buildPlan(inventory: any[], input: OptimizeInput): MealPlanDay[] {
    const nearExpiryNames = new Set(
        inventory
            .filter((item) => item.expiryDate && new Date(item.expiryDate) <= addDays(new Date(), 4))
            .map((item) => item.name.toLowerCase())
    );

    const inventoryMap = new Map<string, { quantity: number; unit: string }>();
    inventory.forEach((item) => {
        const key = item.name.toLowerCase();
        const existing = inventoryMap.get(key);
        const qty = (item.quantity ?? 0) + (existing?.quantity ?? 0);
        inventoryMap.set(key, { quantity: qty, unit: item.unit || "unit" });
    });

    const plan: MealPlanDay[] = [];

    for (let i = 0; i < 7; i++) {
        const meals: MealPlanMeal[] = [];
        ["Breakfast", "Lunch", "Dinner"].forEach((mealType) => {
            const template = chooseTemplate(mealType as any, input.dietaryPreference, nearExpiryNames);
            const scaledIngredients = template.ingredients.map((ing) => {
                const multiplier = input.people * (PORTION_MULTIPLIER[mealType as keyof typeof PORTION_MULTIPLIER] || 1);
                const needed = ing.quantity * multiplier;
                const inventoryEntry = inventoryMap.get(ing.name.toLowerCase());
                const fromInventory = inventoryEntry && inventoryEntry.quantity > 0;
                if (inventoryEntry) {
                    inventoryEntry.quantity = Math.max(0, inventoryEntry.quantity - needed);
                    inventoryMap.set(ing.name.toLowerCase(), inventoryEntry);
                }
                return {
                    name: ing.name,
                    quantity: needed,
                    unit: ing.unit,
                    fromInventory,
                };
            });
            meals.push({
                mealType: mealType as any,
                templateId: template.id,
                name: template.name,
                ingredients: scaledIngredients,
            });
        });

        plan.push({
            day: DAY_NAMES[i],
            meals,
        });
    }

    return plan;
}

function chooseTemplate(
    mealType: "Breakfast" | "Lunch" | "Dinner",
    preference: OptimizeInput["dietaryPreference"],
    nearExpiryNames: Set<string>
) {
    const candidates = MEAL_TEMPLATES.filter((tpl) => tpl.mealType === mealType);
    const filtered = candidates.filter((tpl) => {
        if (preference === "vegetarian") return tpl.diet === "vegetarian";
        if (preference === "low_meat") return tpl.diet !== "omnivore";
        if (preference === "halal") return tpl.diet !== "low_meat"; // simplistic
        return true;
    });
    const pool = filtered.length ? filtered : candidates;
    pool.sort((a, b) => {
        const aScore = a.ingredients.some((ing) => nearExpiryNames.has(ing.name.toLowerCase())) ? 1 : 0;
        const bScore = b.ingredients.some((ing) => nearExpiryNames.has(ing.name.toLowerCase())) ? 1 : 0;
        if (aScore !== bScore) return bScore - aScore;
        const costRank = { low: 3, medium: 2, high: 1 } as const;
        return costRank[a.relativeCost] - costRank[b.relativeCost];
    });
    return pool[0];
}

function buildShoppingList(plan: MealPlanDay[], inventory: any[]) {
    const required = new Map<string, { quantity: number; unit: string }>();
    plan.forEach((day) => {
        day.meals.forEach((meal) => {
            meal.ingredients.forEach((ing) => {
                const key = ing.name.toLowerCase();
                const entry = required.get(key) ?? { quantity: 0, unit: ing.unit };
                entry.quantity += ing.quantity;
                required.set(key, entry);
            });
        });
    });

    const inventoryMap = new Map<string, number>();
    inventory.forEach((item) => {
        inventoryMap.set(item.name.toLowerCase(), (inventoryMap.get(item.name.toLowerCase()) || 0) + (item.quantity ?? 0));
    });

    const shoppingList: ShoppingListItem[] = [];
    let totalCost = 0;
    let inventoryUsed = 0;
    let totalIngredients = 0;

    required.forEach((req, name) => {
        totalIngredients += req.quantity;
        const available = inventoryMap.get(name) || 0;
        if (available >= req.quantity) {
            inventoryUsed += req.quantity;
            return;
        }
        inventoryUsed += available;
        const need = req.quantity - available;
        const costPerUnit = INGREDIENT_COSTS[name] ?? 3;
        const cost = need * costPerUnit;
        totalCost += cost;
        shoppingList.push({
            name,
            quantity: Math.round(need * 100) / 100,
            unit: req.unit,
            cost: Math.round(cost * 100) / 100,
            category: CATEGORY_MAP[name] || "other",
        });
    });

    const nearExpiryUsed = plan.reduce((count, day) => {
        return (
            count +
            day.meals.reduce((dayCount, meal) => {
                return dayCount + meal.ingredients.filter((ing) => ing.fromInventory).length;
            }, 0)
        );
    }, 0);

    return {
        shoppingList,
        totalCost: Math.round(totalCost * 100) / 100,
        inventoryUsageRatio: totalIngredients ? inventoryUsed / totalIngredients : 0,
        nearExpiryUsed,
    };
}

