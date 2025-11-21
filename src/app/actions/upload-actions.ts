// src/app/actions/upload-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

/**
 * Creates an ImageUpload record for the logged-in user and saves the file locally.
 */
export async function uploadFile(formData: FormData): Promise<void> {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        redirect("/upload?error=Not authenticated");
        return;
    }
    const userId = session.userId as string;

    const file = formData.get("file") as File;
    if (!file || file.size === 0) throw new Error("No file uploaded.");

    // Ensure the uploads directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    try {
        await mkdir(uploadDir, { recursive: true });
    } catch (error) {
        console.error("Failed to create upload directory:", error);
        throw new Error("Failed to prepare upload directory.");
    }

    // Generate a unique filename
    const fileExtension = path.extname(file.name);
    const uniqueFileName = `${uuidv4()}${fileExtension}`;
    const filePath = path.join(uploadDir, uniqueFileName);
    const publicPath = `/uploads/${uniqueFileName}`; // Path accessible via HTTP

    // Save the file locally
    const buffer = Buffer.from(await file.arrayBuffer());
    try {
        await writeFile(filePath, buffer);
    } catch (error) {
        console.error("Failed to write file to disk:", error);
        throw new Error("Failed to save the uploaded file.");
    }

    await prisma.imageUpload.create({
        data: {
            userId,
            imageUrl: publicPath,
            status: "UPLOADED",
        },
    });

    revalidatePath("/upload");
    revalidatePath("/admin/uploads"); // Revalidate admin page too
}

/**
 * Gets all uploads for the logged-in user.
 */
export async function getUploads() {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        return [];
    }

    const userId = session.userId as string;
    return await prisma.imageUpload.findMany({
        where: { userId },
        orderBy: { uploadedAt: "desc" },
    });
}

/**
 * Deletes an ImageUpload record owned by the logged-in user.
 * In a real app, this would also delete the file from the storage service.
 */
export async function deleteImageUpload(uploadId: string) {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        throw new Error("Unauthorized");
    }

    const userId = session.userId as string;
    const upload = await prisma.imageUpload.findFirst({
        where: { id: uploadId, userId },
    });

    if (!upload) {
        throw new Error("Upload not found or you do not have permission to delete it.");
    }

    // In a real app, you would also delete the file from the local filesystem or storage service.
    // For local storage: await unlink(path.join(process.cwd(), 'public', upload.imageUrl));

    await prisma.imageUpload.delete({
        where: { id: uploadId },
    });

    revalidatePath("/uploads");
    revalidatePath("/admin/uploads"); // Revalidate admin page too
}