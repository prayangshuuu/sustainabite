// src/app/actions/dashboard-actions.ts
"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { endOfDay, addDays } from 'date-fns';
import { revalidatePath } from "next/cache";

export async function getUserData() {
    const session = await getSession();
    if (!session?.userId) {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
    });

    if (!user) {
        return null;
    }

    // Fetch all data in parallel for maximum performance
    const [
        inventory, 
        allLogs, // Fetch all logs for calculation
        resources, 
        foodReferences
    ] = await Promise.all([
        prisma.inventoryItem.findMany({ where: { userId: user.id }, orderBy: { expiryDate: 'asc' } }),
        prisma.consumptionLog.findMany({ where: { userId: user.id } }),
        prisma.resource.findMany({ take: 3, orderBy: { id: 'desc' } }),
        prisma.foodReference.findMany({ select: { name: true, costPerUnit: true } })
    ]);

    // --- DYNAMIC MONEY SAVED CALCULATION ---
    const foodCostMap = new Map(foodReferences.map(food => [food.name.toLowerCase(), food.costPerUnit]));
    const moneySaved = allLogs.reduce((total, log) => {
        const cost = foodCostMap.get(log.itemName.toLowerCase());
        // If item has a known cost, add it. Otherwise, add a default of $1.50 for the saved item.
        return total + (cost ? cost * log.quantity : 1.50 * log.quantity);
    }, 0);

    // --- STATS CALCULATION ---
    const inventoryCount = inventory.length;
    const expiringSoonCount = inventory.filter(item => {
        const today = new Date();
        const expiryDate = new Date(item.expiryDate);
        const diffDays = (expiryDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
        return diffDays <= 3 && diffDays >= 0;
    }).length;
    const consumedCount = allLogs.length;

    const stats = {
        inventoryCount,
        expiringSoonCount,
        consumedCount,
        moneySaved,
    };

    // Return only the most recent 5 logs for display
    const recentLogs = allLogs.sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()).slice(0, 5);

    return { user, stats, inventory, logs: recentLogs, resources };
}

export async function addToInventory(formData: FormData) {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const name = formData.get("name") as string;
    const quantity = Number(formData.get("quantity"));
    const unit = formData.get("unit") as string;
    const expiryDays = Number(formData.get("expiry"));
    const category = formData.get("category") as string;

    if (!name || !quantity || !unit || !expiryDays) {
        throw new Error("Missing required fields for inventory item.");
    }

    await prisma.inventoryItem.create({
        data: {
            userId: session.userId,
            name,
            quantity,
            unit,
            category,
            expiryDate: addDays(new Date(), expiryDays),
        },
    });

    revalidatePath("/dashboard");
    revalidatePath("/inventory");
}

export async function logConsumption(formData: FormData) {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const itemId = formData.get("itemId") as string;
    const itemName = formData.get("itemName") as string;
    const category = formData.get("category") as string;
    const quantityToLog = Number(formData.get("quantity"));

    if (!itemId || !itemName || !category || !quantityToLog) {
        throw new Error("Missing required fields for consumption log.");
    }

    const itemInInventory = await prisma.inventoryItem.findUnique({ where: { id: itemId } });

    if (!itemInInventory) {
        throw new Error("Item not found in inventory.");
    }

    // Use a transaction to ensure both actions succeed or neither do.
    await prisma.$transaction([
        prisma.consumptionLog.create({
            data: {
                userId: session.userId,
                itemName,
                category,
                quantity: quantityToLog,
            },
        }),
        // Decrement or delete the item
        itemInInventory.quantity > quantityToLog
            ? prisma.inventoryItem.update({
                where: { id: itemId },
                data: { quantity: itemInInventory.quantity - quantityToLog },
              })
            : prisma.inventoryItem.delete({
                where: { id: itemId },
              }),
    ]);

    revalidatePath("/dashboard");
    revalidatePath("/inventory");
    revalidatePath("/logs");
}