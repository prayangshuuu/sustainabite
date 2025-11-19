// app/actions/admin-actions.ts

"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// --- MIDDLEWARE: CHECK ADMIN ACCESS ---
async function checkAdmin() {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
        throw new Error("Unauthorized: Admin access required");
    }
}

// ==========================================
// DASHBOARD STATS
// ==========================================
export async function getAdminStats() {
    await checkAdmin();
    const [userCount, resourceCount, foodRefCount, logsCount] = await Promise.all([
        prisma.user.count(),
        prisma.resource.count(),
        prisma.foodReference.count(),
        prisma.consumptionLog.count(),
    ]);
    return { userCount, resourceCount, foodRefCount, logsCount };
}

// ==========================================
// USER MANAGEMENT
// ==========================================
export async function getAllUsers() {
    await checkAdmin();
    return await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getUserById(id: string) {
    await checkAdmin();
    return await prisma.user.findUnique({ where: { id } });
}

export async function updateUserAdmin(formData: FormData) {
    await checkAdmin();
    const id = formData.get("id") as string;

    await prisma.user.update({
        where: { id },
        data: {
            fullName: formData.get("fullName") as string,
            email: formData.get("email") as string,
            role: formData.get("role") as "USER" | "ADMIN",
            householdSize: parseInt(formData.get("householdSize") as string),
            budgetRange: formData.get("budgetRange") as string,
            dietaryPref: formData.get("dietaryPref") as string,
            location: formData.get("location") as string,
        }
    });

    revalidatePath("/admin/users");
    redirect("/admin/users");
}

export async function deleteUser(formData: FormData) {
    await checkAdmin();
    const userId = formData.get("userId") as string;

    await prisma.inventoryItem.deleteMany({ where: { userId } });
    await prisma.consumptionLog.deleteMany({ where: { userId } });
    await prisma.imageUpload.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } });

    revalidatePath("/admin/users");
}

// ==========================================
// RESOURCE MANAGEMENT
// ==========================================
export async function addResource(formData: FormData) {
    await checkAdmin();

    await prisma.resource.create({
        data: {
            title: formData.get("title") as string,
            category: formData.get("category") as string,
            type: formData.get("type") as string,
            description: formData.get("description") as string,
            url: formData.get("url") as string,
        }
    });

    revalidatePath("/admin/resources");
    revalidatePath("/resources");
}

export async function getResourceById(id: string) {
    await checkAdmin();
    return await prisma.resource.findUnique({ where: { id } });
}

export async function updateResource(formData: FormData) {
    await checkAdmin();
    const id = formData.get("id") as string;

    await prisma.resource.update({
        where: { id },
        data: {
            title: formData.get("title") as string,
            category: formData.get("category") as string,
            type: formData.get("type") as string,
            description: formData.get("description") as string,
            url: formData.get("url") as string,
        }
    });

    revalidatePath("/admin/resources");
    revalidatePath("/resources");
    redirect("/admin/resources");
}

export async function deleteResource(formData: FormData) {
    await checkAdmin();
    const id = formData.get("id") as string;
    await prisma.resource.delete({ where: { id } });
    revalidatePath("/admin/resources");
    revalidatePath("/resources");
}

// ==========================================
// FOOD DATABASE MANAGEMENT
// ==========================================
export async function getAllFoods() {
    await checkAdmin();
    return await prisma.foodReference.findMany({ orderBy: { name: "asc" } });
}

export async function getFoodById(id: string) {
    await checkAdmin();
    return await prisma.foodReference.findUnique({ where: { id } });
}

export async function addFoodReference(formData: FormData) {
    await checkAdmin();
    await prisma.foodReference.create({
        data: {
            name: formData.get("name") as string,
            category: formData.get("category") as string,
            typicalExpiry: parseInt(formData.get("typicalExpiry") as string),
            costPerUnit: parseFloat(formData.get("costPerUnit") as string),
        }
    });
    revalidatePath("/admin/foods");
}

export async function updateFoodReference(formData: FormData) {
    await checkAdmin();
    const id = formData.get("id") as string;

    await prisma.foodReference.update({
        where: { id },
        data: {
            name: formData.get("name") as string,
            category: formData.get("category") as string,
            typicalExpiry: parseInt(formData.get("typicalExpiry") as string),
            costPerUnit: parseFloat(formData.get("costPerUnit") as string),
        }
    });

    revalidatePath("/admin/foods");
    redirect("/admin/foods");
}

export async function deleteFoodReference(formData: FormData) {
    await checkAdmin();
    const id = formData.get("id") as string;
    await prisma.foodReference.delete({ where: { id } });
    revalidatePath("/admin/foods");
}

// ==========================================
// AI SCAN PROCESSING
// ==========================================
export async function getPendingScans() {
    await checkAdmin();
    return await prisma.imageUpload.findMany({
        where: { status: "pending" },
        include: { user: true },
        orderBy: { uploadedAt: "desc" }
    });
}

export async function getScanById(id: string) {
    await checkAdmin();
    return await prisma.imageUpload.findUnique({
        where: { id },
        include: { user: true }
    });
}

export async function deleteScan(formData: FormData) {
    await checkAdmin();
    const id = formData.get("id") as string;
    await prisma.imageUpload.delete({ where: { id } });
    revalidatePath("/admin/scans");
}

export async function processScan(formData: FormData) {
    await checkAdmin();

    const scanId = formData.get("scanId") as string;
    const userId = formData.get("userId") as string;
    const name = formData.get("name") as string;
    const quantity = parseInt(formData.get("quantity") as string);
    const category = formData.get("category") as string;
    const daysToExpiry = parseInt(formData.get("expiry") as string);

    // Calculate Expiry
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysToExpiry);

    // Add Item to User's Inventory
    await prisma.inventoryItem.create({
        data: {
            userId,
            name,
            quantity,
            unit: "pcs",
            category,
            expiryDate,
        }
    });

    // Mark Scan as Processed
    await prisma.imageUpload.update({
        where: { id: scanId },
        data: { status: "processed" }
    });

    revalidatePath("/admin/scans");
    redirect("/admin/scans");
}