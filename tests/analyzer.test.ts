import { describe, it, expect } from "vitest";
import { randomUUID } from "node:crypto";
import { addDays, subDays } from "date-fns";
import {
    generateConsumptionAnalysis,
    defaultAnalyzerConfig,
    type ConsumptionAnalysis,
} from "../src/lib/analyzer";
import type { ConsumptionLog, InventoryItem } from "@prisma/client";

const createLog = (overrides: Partial<ConsumptionLog>): ConsumptionLog => ({
    id: overrides.id || randomUUID(),
    userId: overrides.userId || "user-1",
    itemName: overrides.itemName || "Sample",
    category: overrides.category || "Misc",
    quantity: overrides.quantity ?? 1,
    loggedAt: overrides.loggedAt || new Date(),
});

const createInventoryItem = (overrides: Partial<InventoryItem>): InventoryItem => ({
    id: overrides.id || randomUUID(),
    userId: overrides.userId || "user-1",
    name: overrides.name || "Sample",
    quantity: overrides.quantity ?? 1,
    unit: overrides.unit || "pcs",
    expiryDate: overrides.expiryDate || addDays(new Date(), 5),
    category: overrides.category || "Misc",
    addedAt: overrides.addedAt || new Date(),
});

describe("generateConsumptionAnalysis", () => {
    const config = {
        ...defaultAnalyzerConfig,
        wasteWindowStartDays: 2,
        wasteWindowEndDays: 6,
    };

    it("flags over-consumption based on adaptive multiplier", () => {
        const now = new Date();
        const logs: ConsumptionLog[] = [
            createLog({ category: "Fruit", quantity: 5, loggedAt: subDays(now, 1) }),
            createLog({ category: "Fruit", quantity: 4, loggedAt: subDays(now, 2) }),
            createLog({ category: "Veg", quantity: 1, loggedAt: subDays(now, 3) }),
        ];
        const inventory: InventoryItem[] = [
            createInventoryItem({ category: "Veg", expiryDate: addDays(now, 3), quantity: 1, name: "Spinach" }),
        ];

        const analysis = generateConsumptionAnalysis(logs, inventory, config);
        expect(analysis.overConsumptionCategories).toContain("Fruit");
        expect(analysis.underConsumptionCategories).toContain("Veg");
    });

    it("predicts waste risk items inside configured window", () => {
        const now = new Date();
        const logs: ConsumptionLog[] = [
            createLog({ category: "Dairy", quantity: 1, loggedAt: subDays(now, 5) }),
        ];
        const inventory: InventoryItem[] = [
            createInventoryItem({ category: "Dairy", expiryDate: addDays(now, 4), quantity: 2, name: "Yogurt" }),
            createInventoryItem({ category: "Dairy", expiryDate: addDays(now, 10), quantity: 1, name: "Cheese" }),
        ];

        const analysis = generateConsumptionAnalysis(logs, inventory, config);
        expect(analysis.wasteRiskItems.map((item) => item.name)).toContain("Yogurt");
        expect(analysis.wasteRiskItems.map((item) => item.name)).not.toContain("Cheese");
    });
});

