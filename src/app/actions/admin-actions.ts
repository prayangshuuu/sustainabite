// app/actions/admin-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// --- MIDDLEWARE CHECK ---
async function checkAdmin() {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
        throw new Error("Unauthorized: Admin access required");
    }
}

// --- STATS ---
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

// --- USER MANAGEMENT ---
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

    // Delete related data manually to prevent foreign key errors
    await prisma.inventoryItem.deleteMany({ where: { userId } });
    await prisma.consumptionLog.deleteMany({ where: { userId } });
    await prisma.imageUpload.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } });

    revalidatePath("/admin/users");
}

// --- RESOURCE MANAGEMENT ---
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