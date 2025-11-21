// app/actions/upload-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function uploadFile(formData: FormData): Promise<void> {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        redirect("/upload?error=Not authenticated");
        return;
    }

    // In a real app, we would upload the file to AWS S3 or Cloudinary here.
    // For the Hackathon Part 1, we just save the record to the DB to prove it works.

    const file = formData.get("file") as File;
    const fileName = file.name || "unknown_image.jpg";
    const userId = session.userId as string;

    await prisma.imageUpload.create({
        data: {
            userId,
            imageUrl: `/uploads/${fileName}`, // Mock path
            status: "pending", // Waiting for AI (Part 2)
        },
    });

    revalidatePath("/upload");
}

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