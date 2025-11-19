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

    // THE FIX: `cookies()` is a Promise here and must be awaited.
    const cookieStore = await cookies();
    cookieStore.set("session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });
}

export async function registerUser(formData: FormData) {
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password || !fullName) {
        return { error: "All fields are required" };
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        return { error: "User already exists" };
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

export async function loginUser(formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new Error("Invalid credentials");
    }

    await createSession({ userId: user.id, role: user.role });

    if (user.role === "ADMIN") {
        redirect("/admin");
    } else {
        redirect("/dashboard");
    }
}

export async function logout() {
    // THE FIX: `cookies()` is a Promise here and must be awaited.
    const cookieStore = await cookies();
    cookieStore.delete("session");
    redirect("/login");
}