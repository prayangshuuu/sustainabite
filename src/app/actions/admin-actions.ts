// src/app/actions/admin-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { addDays } from "date-fns";

// --- USER ACTIONS ---
export async function createUserByAdmin(formData: FormData) {
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as Role;
    if (!email || !password || !fullName || !role) throw new Error("All fields are required");
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) throw new Error("User with this email already exists");
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.create({ data: { fullName, email, password: hashedPassword, role } });
    revalidatePath("/admin/users");
    redirect("/admin/users");
}
export async function updateUserByAdmin(formData: FormData) {
    const id = formData.get("id") as string;
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as Role;
    if (!id || !email || !fullName || !role) throw new Error("Required fields are missing");
    const updateData: any = { fullName, email, role };
    if (password) {
        updateData.password = await bcrypt.hash(password, 10);
    }
    await prisma.user.update({ where: { id }, data: updateData });
    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/edit/${id}`);
    redirect("/admin/users");
}
export async function deleteUser(userId: string) {
    if (!userId) throw new Error("User ID is required");
    await prisma.inventoryItem.deleteMany({ where: { userId } });
    await prisma.consumptionLog.deleteMany({ where: { userId } });
    await prisma.imageUpload.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/admin/users");
}

// --- INVENTORY ACTIONS ---
export async function createInventoryItemByAdmin(formData: FormData) {
    const userId = formData.get("userId") as string;
    const name = formData.get("name") as string;
    const quantity = Number(formData.get("quantity"));
    const unit = formData.get("unit") as string;
    const expiryDays = Number(formData.get("expiry"));
    const category = formData.get("category") as string;
    if (!userId || !name || !quantity || !unit || !expiryDays || !category) throw new Error("All fields are required.");
    await prisma.inventoryItem.create({ data: { userId, name, quantity, unit, category, expiryDate: addDays(new Date(), expiryDays) } });
    revalidatePath("/admin/inventory");
    redirect("/admin/inventory");
}
export async function updateInventoryItemByAdmin(formData: FormData) {
    const id = formData.get("id") as string;
    const userId = formData.get("userId") as string;
    const name = formData.get("name") as string;
    const quantity = Number(formData.get("quantity"));
    const unit = formData.get("unit") as string;
    const expiryDate = new Date(formData.get("expiryDate") as string);
    const category = formData.get("category") as string;
    if (!id || !userId || !name || !quantity || !unit || !expiryDate || !category) throw new Error("All fields are required.");
    await prisma.inventoryItem.update({ where: { id }, data: { userId, name, quantity, unit, expiryDate, category } });
    revalidatePath("/admin/inventory");
    revalidatePath(`/admin/inventory/edit/${id}`);
    redirect("/admin/inventory");
}
export async function deleteInventoryItem(itemId: string) {
    if (!itemId) throw new Error("Item ID is required");
    await prisma.inventoryItem.delete({ where: { id: itemId } });
    revalidatePath("/admin/inventory");
}

// --- COMMUNITY POST ACTIONS (FOR ADMIN) ---
export async function createCommunityPost(formData: FormData) {
    revalidatePath("/admin/community");
    redirect("/admin/community");
}
export async function updateCommunityPost(formData: FormData) {
    const id = formData.get("id") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const status = formData.get("status") as string;
    if (!id || !title || !status) throw new Error("Required fields are missing.");
    await prisma.communityPost.update({
        where: { id },
        data: { title, description, status },
    });
    revalidatePath("/admin/community");
    revalidatePath(`/admin/community/edit/${id}`);
    redirect("/admin/community");
}
export async function deleteCommunityPost(postId: string) {
    if (!postId) throw new Error("Post ID is required");
    await prisma.communityPost.delete({ where: { id: postId } });
    revalidatePath("/admin/community");
}

// --- SYSTEM SETTINGS ---
export async function getSystemSettings() {
    let settings = await prisma.systemSettings.findFirst();
    if (!settings) {
        settings = await prisma.systemSettings.create({
            data: { 
                enableOptionalOcrItems: true, 
                enableConsumptionAnalyzer: true,
                analyzerConfig: {
                    weeklyTrends: true,
                    wastePrediction: true,
                    imbalanceFlags: true,
                    heatmap: true,
                    overConsumptionMultiplier: 1.3,
                    underConsumptionMultiplier: 0.5,
                    imbalanceThreshold: 0.35,
                    wasteWindowStartDays: 3,
                    wasteWindowEndDays: 7,
                }
            },
        });
    }
    return settings;
}
export async function updateSystemSettings(formData: FormData) {
    const enableOptionalOcrItems = formData.get('enableOptionalOcrItems') === 'on';
    const enableConsumptionAnalyzer = formData.get('enableConsumptionAnalyzer') === 'on';
    const getNumber = (key: string, fallback: number) => {
        const raw = formData.get(key);
        const parsed = raw !== null ? Number(raw) : NaN;
        return Number.isFinite(parsed) ? parsed : fallback;
    };
    
    const analyzerConfig = {
        weeklyTrends: formData.get('analyzerConfig.weeklyTrends') === 'on',
        wastePrediction: formData.get('analyzerConfig.wastePrediction') === 'on',
        imbalanceFlags: formData.get('analyzerConfig.imbalanceFlags') === 'on',
        heatmap: formData.get('analyzerConfig.heatmap') === 'on',
        overConsumptionMultiplier: getNumber('analyzerConfig.overConsumptionMultiplier', 1.3),
        underConsumptionMultiplier: getNumber('analyzerConfig.underConsumptionMultiplier', 0.5),
        imbalanceThreshold: getNumber('analyzerConfig.imbalanceThreshold', 0.35),
        wasteWindowStartDays: getNumber('analyzerConfig.wasteWindowStartDays', 3),
        wasteWindowEndDays: getNumber('analyzerConfig.wasteWindowEndDays', 7),
    };

    const settings = await getSystemSettings();
    await prisma.systemSettings.update({
        where: { id: settings.id },
        data: { 
            enableOptionalOcrItems, 
            enableConsumptionAnalyzer,
            analyzerConfig
        },
    });
    revalidatePath('/admin/settings');
}

// --- IMAGE UPLOAD ACTIONS (FOR ADMIN) ---
export async function deleteImageUploadByAdmin(uploadId: string) {
    if (!uploadId) throw new Error("Upload ID is required");
    await prisma.imageUpload.delete({ where: { id: uploadId } });
    revalidatePath("/admin/uploads");
}

// --- OTHER ACTIONS ---
// ... (rest of the actions)
export async function createScanByAdmin(formData: FormData) {
    const userId = formData.get("userId") as string;
    const imageUrl = formData.get("imageUrl") as string;
    const status = formData.get("status") as string;
    if (!userId || !imageUrl || !status) throw new Error("All fields are required");
    await prisma.imageUpload.create({ data: { userId, imageUrl, status } });
    revalidatePath("/admin/scans");
    redirect("/admin/scans");
}
export async function updateScanByAdmin(formData: FormData) {
    const id = formData.get("id") as string;
    const userId = formData.get("userId") as string;
    const imageUrl = formData.get("imageUrl") as string;
    const status = formData.get("status") as string;
    if (!id || !userId || !imageUrl || !status) throw new Error("All fields are required");
    await prisma.imageUpload.update({ where: { id }, data: { userId, imageUrl, status } });
    revalidatePath("/admin/scans");
    revalidatePath(`/admin/scans/edit/${id}`);
    redirect("/admin/scans");
}
export async function deleteScan(scanId: string) {
    if (!scanId) throw new Error("Scan ID is required");
    await prisma.imageUpload.delete({ where: { id: scanId } });
    revalidatePath("/admin/scans");
}
export async function createLogByAdmin(formData: FormData) {
    const userId = formData.get("userId") as string;
    const itemName = formData.get("itemName") as string;
    const category = formData.get("category") as string;
    const quantity = Number(formData.get("quantity"));
    if (!userId || !itemName || !category || !quantity) throw new Error("All fields are required");
    await prisma.consumptionLog.create({ data: { userId, itemName, category, quantity } });
    revalidatePath("/admin/logs");
    redirect("/admin/logs");
}
export async function updateLogByAdmin(formData: FormData) {
    const id = formData.get("id") as string;
    const userId = formData.get("userId") as string;
    const itemName = formData.get("itemName") as string;
    const category = formData.get("category") as string;
    const quantity = Number(formData.get("quantity"));
    if (!id || !userId || !itemName || !category || !quantity) throw new Error("All fields are required");
    await prisma.consumptionLog.update({ where: { id }, data: { userId, itemName, category, quantity } });
    revalidatePath("/admin/logs");
    revalidatePath(`/admin/logs/edit/${id}`);
    redirect("/admin/logs");
}
export async function deleteLog(logId: string) {
    if (!logId) throw new Error("Log ID is required");
    await prisma.consumptionLog.delete({ where: { id: logId } });
    revalidatePath("/admin/logs");
}
export async function createFoodReference(formData: FormData) {
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const typicalExpiry = Number(formData.get("typicalExpiry"));
    const costPerUnit = parseFloat(formData.get("costPerUnit") as string);
    if (!name || !category || isNaN(typicalExpiry) || isNaN(costPerUnit)) throw new Error("All fields are required and must be valid numbers");
    await prisma.foodReference.create({ data: { name, category, typicalExpiry, costPerUnit } });
    revalidatePath("/admin/foods");
    redirect("/admin/foods");
}
export async function updateFoodReference(formData: FormData) {
    const id = formData.get("id") as string;
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const typicalExpiry = Number(formData.get("typicalExpiry"));
    const costPerUnit = parseFloat(formData.get("costPerUnit") as string);
    if (!id || !name || !category || isNaN(typicalExpiry) || isNaN(costPerUnit)) throw new Error("All fields are required and must be valid numbers");
    await prisma.foodReference.update({ where: { id }, data: { name, category, typicalExpiry, costPerUnit } });
    revalidatePath("/admin/foods");
    revalidatePath(`/admin/foods/edit/${id}`);
    redirect("/admin/foods");
}
export async function deleteFoodReference(foodId: string) {
    if (!foodId) throw new Error("Food ID is required");
    await prisma.foodReference.delete({ where: { id: foodId } });
    revalidatePath("/admin/foods");
}
export async function createResource(formData: FormData) {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const url = formData.get("url") as string;
    const category = formData.get("category") as string;
    const type = formData.get("type") as string;
    if (!title || !description || !category || !type) throw new Error("All fields are required");
    await prisma.resource.create({ data: { title, description, url, category, type } });
    revalidatePath("/admin/resources");
    redirect("/admin/resources");
}
export async function updateResource(formData: FormData) {
    const id = formData.get("id") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const url = formData.get("url") as string;
    const category = formData.get("category") as string;
    const type = formData.get("type") as string;
    if (!id || !title || !description || !category || !type) throw new Error("All fields are required");
    await prisma.resource.update({ where: { id }, data: { title, description, url, category, type } });
    revalidatePath("/admin/resources");
revalidatePath(`/admin/resources/edit/${id}`);
    redirect("/admin/resources");
}
export async function deleteResource(resourceId: string) {
    if (!resourceId) throw new Error("Resource ID is required");
    await prisma.resource.delete({ where: { id: resourceId } });
    revalidatePath("/admin/resources");
}