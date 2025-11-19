// app/actions/upload-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function uploadFile(formData: FormData) {
    const session = await getSession();
    if (!session) return { error: "Not authenticated" };

    // In a real app, we would upload the file to AWS S3 or Cloudinary here.
    // For the Hackathon Part 1, we just save the record to the DB to prove it works.

    const file = formData.get("file") as File;
    const fileName = file.name || "unknown_image.jpg";

    await prisma.imageUpload.create({
        data: {
            userId: session.userId as string,
            imageUrl: `/uploads/${fileName}`, // Mock path
            status: "pending", // Waiting for AI (Part 2)
        },
    });

    revalidatePath("/upload");
}

export async function getUploads() {
    const session = await getSession();
    if (!session) return [];

    return await prisma.imageUpload.findMany({
        where: { userId: session.userId as string },
        orderBy: { uploadedAt: "desc" },
    });
}