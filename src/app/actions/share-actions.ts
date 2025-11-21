// src/app/actions/share-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { subHours } from 'date-fns';

// ... (donateItem, getAvailablePosts, claimItem, getMyClaims, confirmReception functions remain the same)
export async function donateItem(formData: FormData) {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') throw new Error("Unauthorized");
    const userId = session.userId as string;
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
        where: { id: inventoryItemId, userId: userId },
    });
    if (!itemToDonate) throw new Error("Item not found in your inventory.");
    if (quantityToDonate > itemToDonate.quantity) throw new Error("Cannot donate more than you have.");
    await prisma.$transaction(async (tx) => {
        await tx.communityPost.create({
            data: {
                title: itemToDonate.name,
                description: `Donated by ${session.fullName || 'a community member'}.`,
                category: itemToDonate.category,
                quantity: quantityToDonate,
                unit: itemToDonate.unit,
                expiryDate: itemToDonate.expiryDate,
                latitude,
                longitude,
                addressText,
                pickupNote,
                donorId: userId,
            },
        });
        if (quantityToDonate < itemToDonate.quantity) {
            await tx.inventoryItem.update({
                where: { id: inventoryItemId },
                data: { quantity: itemToDonate.quantity - quantityToDonate },
            });
        } else {
            await tx.inventoryItem.delete({
                where: { id: inventoryItemId },
            });
        }
    });
    revalidatePath("/inventory");
    revalidatePath("/share");
    revalidatePath("/dashboard");
    redirect("/share/explore");
}
export async function getAvailablePosts() {
    await releaseExpiredClaims(); 
    return await prisma.communityPost.findMany({
        where: { status: "AVAILABLE" },
        include: {
            donor: { select: { fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
}
export async function claimItem(postId: string): Promise<{ success: boolean; error?: string; claimedItemId?: string }> {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        return { success: false, error: "You must be logged in to claim an item." };
    }
    const userId = session.userId as string;
    const post = await prisma.communityPost.findUnique({ where: { id: postId } });
    if (!post) {
        return { success: false, error: "This item could not be found. It may have been deleted." };
    }
    if (post.status !== "AVAILABLE") {
        return { success: false, error: "Sorry, this item has already been claimed by someone else." };
    }
    if (post.donorId === userId) {
        return { success: false, error: "You cannot claim your own item." };
    }
    await prisma.communityPost.update({
        where: { id: postId },
        data: {
            status: "CLAIMED",
            receiverId: userId,
            updatedAt: new Date(),
        },
    });
    revalidatePath("/share/explore");
    revalidatePath("/share/claims");
    return { success: true, claimedItemId: postId };
}
export async function getMyClaims() {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') redirect("/login");
    const userId = session.userId as string;
    return await prisma.communityPost.findMany({
        where: { receiverId: userId, status: "CLAIMED" },
        orderBy: { updatedAt: 'desc' },
    });
}
export async function confirmReception(postId: string): Promise<{ success: boolean; error?: string }> {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        return { success: false, error: "You must be logged in." };
    }
    const userId = session.userId as string;
    const post = await prisma.communityPost.findUnique({
        where: { id: postId, receiverId: userId },
    });
    if (!post) {
        return { success: false, error: "Claimed item not found." };
    }
    await prisma.$transaction([
        prisma.inventoryItem.create({
            data: {
                userId: userId,
                name: post.title,
                quantity: post.quantity,
                unit: post.unit,
                expiryDate: post.expiryDate,
                category: post.category,
            },
        }),
        prisma.communityPost.delete({
            where: { id: postId },
        }),
    ]);
    revalidatePath('/share/claims');
    revalidatePath('/inventory');
    revalidatePath('/dashboard');
    return { success: true };
}

/**
 * Allows a user to manually release a claim they made.
 */
export async function releaseClaimByUser(postId: string): Promise<{ success: boolean; error?: string }> {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        return { success: false, error: "You must be logged in." };
    }
    const userId = session.userId as string;

    const post = await prisma.communityPost.findUnique({
        where: { id: postId, receiverId: userId },
    });

    if (!post) {
        return { success: false, error: "Claimed item not found." };
    }

    await prisma.communityPost.update({
        where: { id: postId },
        data: {
            status: "AVAILABLE",
            receiverId: null,
        },
    });

    revalidatePath('/share/claims');
    revalidatePath('/share/explore');
    revalidatePath('/dashboard');

    return { success: true };
}

export async function releaseExpiredClaims() {
    const sixHoursAgo = subHours(new Date(), 6);
    const expiredClaims = await prisma.communityPost.findMany({
        where: {
            status: "CLAIMED",
            updatedAt: { lt: sixHoursAgo },
        },
    });
    if (expiredClaims.length === 0) return { success: true, releasedCount: 0 };
    const idsToRelease = expiredClaims.map(claim => claim.id);
    const result = await prisma.communityPost.updateMany({
        where: { id: { in: idsToRelease } },
        data: { status: "AVAILABLE", receiverId: null },
    });
    revalidatePath('/share/explore');
    revalidatePath('/share/claims');
    return { success: true, releasedCount: result.count };
}