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

    const [
        inventory, 
        allLogs,
        resources, 
        foodReferences,
        foodCategories // **THE FIX**: Fetch distinct categories
    ] = await Promise.all([
        prisma.inventoryItem.findMany({ where: { userId: user.id }, orderBy: { expiryDate: 'asc' } }),
        prisma.consumptionLog.findMany({ where: { userId: user.id } }),
        prisma.resource.findMany({ take: 3, orderBy: { id: 'desc' } }),
        prisma.foodReference.findMany({ select: { name: true, costPerUnit: true } }),
        prisma.foodReference.findMany({
            select: { category: true },
            distinct: ['category']
        })
    ]);

    const foodCostMap = new Map(foodReferences.map(food => [food.name.toLowerCase(), food.costPerUnit]));
    const moneySaved = allLogs.reduce((total, log) => {
        const cost = foodCostMap.get(log.itemName.toLowerCase());
        return total + (cost ? cost * log.quantity : 1.50 * log.quantity);
    }, 0);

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

    const recentLogs = allLogs.sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()).slice(0, 5);
    const categories = foodCategories.map(c => c.category);

    return { user, stats, inventory, logs: recentLogs, resources, categories };
}

export async function addToInventory(formData: FormData) {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const name = formData.get("name") as string;
    const quantity = Number(formData.get("quantity"));
    const unit = formData.get("unit") as string;
    const expiryDays = Number(formData.get("expiry"));
    const category = formData.get("category") as string;

    if (!name || !quantity || !unit || !expiryDays || !category) {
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

    await prisma.$transaction([
        prisma.consumptionLog.create({
            data: {
                userId: session.userId,
                itemName,
                category,
                quantity: quantityToLog,
            },
        }),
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