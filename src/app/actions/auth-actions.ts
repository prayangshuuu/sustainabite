// app/actions/auth-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { SignJWT } from "jose";

const SECRET_KEY = new TextEncoder().encode("SUSTAINABITE_SUPER_SECRET_KEY_2025");

async function createSession(payload: any) {
    const token = await new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("1d")
        .sign(SECRET_KEY);

    const cookieStore = await cookies();
    cookieStore.set("session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });
}

export async function registerUser(formData: FormData): Promise<void> {
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password || !fullName) {
        redirect("/register?error=All fields are required");
        return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        redirect("/register?error=User with this email already exists");
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            fullName,
            email,
            password: hashedPassword,
            role: "USER",
        },
    });

    await createSession({ userId: user.id, role: user.role });
    redirect("/dashboard");
}

export async function loginUser(formData: FormData): Promise<{ success: boolean; error?: string }> {
    try {
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        if (!email || !password) {
            return { success: false, error: "Email and password are required." };
        }

        // Check database connection
        let user;
        try {
            user = await prisma.user.findUnique({ where: { email } });
        } catch (dbError: any) {
            console.error("Database error during login:", dbError);
            return { 
                success: false, 
                error: "Database connection error. Please ensure the database is properly configured and seeded." 
            };
        }

        if (!user) {
            return { success: false, error: "Invalid email or password." };
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return { success: false, error: "Invalid email or password." };
        }

        await createSession({ userId: user.id, role: user.role });

        return { success: true };
    } catch (error: any) {
        console.error("Login error:", error);
        return { 
            success: false, 
            error: error.message || "An unexpected error occurred. Please try again later." 
        };
    }
}

export async function logout() {
    const cookieStore = await cookies();
    cookieStore.delete("session");
    redirect("/login");
}