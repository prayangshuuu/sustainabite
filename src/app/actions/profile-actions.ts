// src/app/actions/profile-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function updateUserProfile(formData: FormData) {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        redirect('/login');
    }
    const userId = session.userId as string;

    const fullName = formData.get("fullName") as string;
    const householdSize = Number(formData.get("householdSize"));
    const location = formData.get("location") as string;
    const dietaryPref = formData.get("dietaryPref") as string;

    if (!fullName || !householdSize) {
        throw new Error("Full Name and Household Size are required.");
    }

    await prisma.user.update({
        where: { id: userId },
        data: {
            fullName,
            householdSize,
            location,
            dietaryPref,
        },
    });

    // Revalidate the profile page to show the updated information instantly
    revalidatePath("/profile");

    // Optionally, you can redirect or just let the page re-render.
    // For a better UX, we'll just revalidate and stay on the page.
}