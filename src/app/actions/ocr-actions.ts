// src/app/actions/ocr-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { invalidateAnalyzerCacheForUser } from "@/app/actions/dashboard-actions";
import { addDays } from "date-fns";

/**
 * Fetches the master list of all food items for client-side string matching.
 */
export async function getMasterFoodList() {
    const foods = await prisma.foodReference.findMany({
        select: {
            name: true,
            category: true,
            typicalExpiry: true,
        },
    });
    return foods.map(food => ({
        name: food.name,
        category: food.category,
        typicalExpiry: food.typicalExpiry,
    }));
}

/**
 * Logs the raw OCR text and the parsed data to the ImageUpload record.
 */
export async function logScanResult(scanId: string, rawText: string, parsedItems: any[]) {
    await prisma.imageUpload.update({
        where: { id: scanId },
        data: {
            detectedText: rawText,
            parsedData: parsedItems,
            status: "PROCESSED",
        },
    });
}

interface ScannedItem {
    name: string;
    category: string;
    quantity: number;
    expiryDate: Date;
    unit: string;
}

/**
 * A new action to add multiple items from the reviewed OCR results to inventory.
 * This action now intelligently merges with existing inventory items.
 */
export async function addMultipleToInventory(items: ScannedItem[]) {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') throw new Error("Unauthorized");
    const userId = session.userId as string;

    for (const item of items) {
        const existingItem = await prisma.inventoryItem.findFirst({
            where: {
                userId: userId,
                name: { equals: item.name, mode: 'insensitive' },
            },
        });

        if (existingItem) {
            await prisma.inventoryItem.update({
                where: { id: existingItem.id },
                data: {
                    quantity: existingItem.quantity + item.quantity,
                    // Use the later expiry date when merging
                    expiryDate: item.expiryDate > existingItem.expiryDate ? item.expiryDate : existingItem.expiryDate,
                },
            });
        } else {
            await prisma.inventoryItem.create({
                data: {
                    userId: userId,
                    name: item.name,
                    category: item.category,
                    quantity: item.quantity,
                    unit: item.unit,
                    expiryDate: item.expiryDate,
                },
            });
        }
    }

    invalidateAnalyzerCacheForUser(userId);
    revalidatePath("/inventory");
    revalidatePath("/dashboard");
}