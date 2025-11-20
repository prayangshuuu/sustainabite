// src/app/actions/ocr-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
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
    // Convert to a plain object to ensure it's serializable for client components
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

/**
 * A new action to add multiple items from the reviewed OCR results to inventory.
 */
export async function addMultipleToInventory(items: { name: string; category: string; quantity: number; expiry: number }[]) {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const itemsToCreate = items.map(item => ({
        userId: session.userId!,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        unit: 'pcs', // Default unit for scanned items
        expiryDate: addDays(new Date(), item.expiry),
    }));

    await prisma.inventoryItem.createMany({
        data: itemsToCreate,
    });

    revalidatePath("/inventory");
    revalidatePath("/dashboard");
}