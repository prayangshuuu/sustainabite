// src/app/actions/share-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/**
 * Moves a specific quantity of an item from inventory to the community share.
 */
export async function donateItem(formData: FormData) {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const inventoryItemId = formData.get("inventoryItemId") as string;
    const quantityToDonate = parseInt(formData.get("quantity") as string, 10);
    const pickupNote = formData.get("pickupNote") as string;
    const latitude = parseFloat(formData.get("latitude") as string);
    const longitude = parseFloat(formData.get("longitude") as string);
    const addressText = formData.get("addressText") as string;

    if (!inventoryItemId || !pickupNote || !latitude || !longitude || !addressText || isNaN(quantityToDonate) || quantityToDonate <= 0) {
        throw new Error("Missing or invalid fields for donation.");
    }

    const itemToDonate = await prisma.inventoryItem.findUnique({
        where: { id: inventoryItemId, userId: session.userId },
    });

    if (!itemToDonate) throw new Error("Item not found in your inventory.");
    if (quantityToDonate > itemToDonate.quantity) throw new Error("Cannot donate more than you have.");

    // Use a transaction to ensure all database operations succeed or fail together.
    await prisma.$transaction(async (tx) => {
        // 1. Create the public community post
        await tx.communityPost.create({
            data: {
                title: itemToDonate.name,
                description: `Donated by ${session.fullName || 'a community member'}.`,
                category: itemToDonate.category,
                quantity: quantityToDonate, // Use the specified quantity
                unit: itemToDonate.unit,
                expiryDate: itemToDonate.expiryDate,
                latitude,
                longitude,
                addressText,
                pickupNote,
                donorId: session.userId,
            },
        });

        // 2. Decrement or delete the item from user's inventory
        if (quantityToDonate < itemToDonate.quantity) {
            // If donating a partial amount, just update the quantity
            await tx.inventoryItem.update({
                where: { id: inventoryItemId },
                data: { quantity: itemToDonate.quantity - quantityToDonate },
            });
        } else {
            // If donating the full amount, delete the item
            await tx.inventoryItem.delete({
                where: { id: inventoryItemId },
            });
        }
    });

    revalidatePath("/inventory");
    revalidatePath("/share");
    revalidatePath("/dashboard");
    redirect("/share/explore"); // Redirect to the explore page to see the new post
}

/**
 * Fetches all community posts that are currently available to be claimed.
 */
export async function getAvailablePosts() {
    return await prisma.communityPost.findMany({
        where: { status: "AVAILABLE" },
        include: {
            donor: { select: { fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
}

/**
 * Allows a user to claim an available food item.
 */
export async function claimItem(postId: string) {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const post = await prisma.communityPost.findUnique({ where: { id: postId } });

    if (!post) throw new Error("Post not found.");
    if (post.status !== "AVAILABLE") throw new Error("Item has already been claimed.");
    if (post.donorId === session.userId) throw new Error("You cannot claim your own item.");

    await prisma.communityPost.update({
        where: { id: postId },
        data: {
            status: "CLAIMED",
            receiverId: session.userId,
        },
    });

    revalidatePath("/share/explore");
    revalidatePath("/share/claims");
    redirect("/share/claims");
}

/**
 * Fetches all items claimed by the currently logged-in user.
 */
export async function getMyClaims() {
    const session = await getSession();
    if (!session?.userId) redirect("/login");

    return await prisma.communityPost.findMany({
        where: { receiverId: session.userId },
        orderBy: { updatedAt: 'desc' },
    });
}