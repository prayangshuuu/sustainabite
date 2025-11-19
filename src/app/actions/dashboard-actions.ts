// app/actions/dashboard-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// Get all data for the user
export async function getUserData() {
    const session = await getSession();
    if (!session) return null;

    const [user, inventory, logs, resources] = await Promise.all([
        prisma.user.findUnique({ where: { id: session.userId as string } }),
        prisma.inventoryItem.findMany({ where: { userId: session.userId as string }, orderBy: { expiryDate: 'asc' } }),
        prisma.consumptionLog.findMany({ where: { userId: session.userId as string }, orderBy: { loggedAt: 'desc' }, take: 10 }),
        prisma.resource.findMany({ take: 3 }), // Just get 3 tips for the dashboard
    ]);

    return { user, inventory, logs, resources };
}

// Add item to Inventory
export async function addToInventory(formData: FormData) {
    const session = await getSession();
    if (!session) return { error: "Not authenticated" };

    const name = formData.get("name") as string;
    const quantity = parseInt(formData.get("quantity") as string);
    const unit = formData.get("unit") as string;
    const category = formData.get("category") as string;
    const daysToExpiry = parseInt(formData.get("expiry") as string);

    // Calculate date
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysToExpiry);

    await prisma.inventoryItem.create({
        data: {
            userId: session.userId as string,
            name,
            quantity,
            unit,
            category,
            expiryDate,
        },
    });

    revalidatePath("/dashboard");
}

// Log Consumption (Eat food)
export async function logConsumption(formData: FormData) {
    const session = await getSession();
    if (!session) return { error: "Not authenticated" };

    const itemName = formData.get("itemName") as string;
    const quantity = parseInt(formData.get("quantity") as string);
    const category = formData.get("category") as string;
    const itemId = formData.get("itemId") as string;

    // Create the Log
    await prisma.consumptionLog.create({
        data: {
            userId: session.userId as string,
            itemName,
            quantity,
            category,
        },
    });

    // Remove from Inventory (if linked to an item)
    if (itemId) {
        const item = await prisma.inventoryItem.findUnique({ where: { id: itemId } });
        if (item) {
            if (item.quantity <= quantity) {
                await prisma.inventoryItem.delete({ where: { id: itemId } });
            } else {
                await prisma.inventoryItem.update({
                    where: { id: itemId },
                    data: { quantity: item.quantity - quantity }
                });
            }
        }
    }

    revalidatePath("/dashboard");
}