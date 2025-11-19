// app/actions/auth-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function registerUser(formData: FormData) {
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password || !fullName) {
        return { error: "All fields are required" };
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        return { error: "User already exists" };
    }

    // Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User
    const user = await prisma.user.create({
        data: {
            fullName,
            email,
            password: hashedPassword,
            role: "USER",
        },
    });

    // Log them in immediately
    await createSession({ userId: user.id, role: user.role });
    redirect("/dashboard");
}

export async function loginUser(formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return { error: "Invalid credentials" };
    }

    // Create Session
    await createSession({ userId: user.id, role: user.role });

    // Redirect based on Role
    if (user.role === "ADMIN") {
        redirect("/admin");
    } else {
        redirect("/dashboard");
    }
}