// app/actions/profile-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateProfile(formData: FormData) {
    const session = await getSession();
    if (!session) return { error: "Not authenticated" };

    const fullName = formData.get("fullName") as string;
    const householdSize = parseInt(formData.get("householdSize") as string);
    const dietaryPref = formData.get("dietaryPref") as string;
    const budgetRange = formData.get("budgetRange") as string;
    const location = formData.get("location") as string;

    await prisma.user.update({
        where: { id: session.userId as string },
        data: {
            fullName,
            householdSize,
            dietaryPref,
            budgetRange,
            location,
        },
    });

    revalidatePath("/profile");
    revalidatePath("/dashboard");

    // Optional: Return success message or redirect
    // redirect("/dashboard"); // Uncomment if you want to kick them back to dashboard
}

export async function getUserProfile() {
    const session = await getSession();
    if (!session) return null;

    return await prisma.user.findUnique({
        where: { id: session.userId as string }
    });
}