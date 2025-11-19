// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = new TextEncoder().encode("SUSTAINABITE_SUPER_SECRET_KEY_2025");

export async function middleware(request: NextRequest) {
    const session = request.cookies.get("session")?.value;
    const { pathname } = request.nextUrl;

    // Try to decrypt the session
    let payload = null;
    if (session) {
        try {
            const verified = await jwtVerify(session, SECRET_KEY, { algorithms: ["HS256"] });
            payload = verified.payload;
        } catch (err) {
            console.log("Invalid Token");
        }
    }

    // If user is on Login or Register but already logged in redirect to Dashboard
    if ((pathname === "/login" || pathname === "/register") && payload) {
        if (payload.role === "ADMIN") {
            return NextResponse.redirect(new URL("/admin", request.url));
        }
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Protected Routes Dashboard must be logged in
    if (pathname.startsWith("/dashboard")) {
        if (!payload) return NextResponse.redirect(new URL("/login", request.url));
    }

    // Admin Routes must be ADMIN
    if (pathname.startsWith("/admin")) {
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.redirect(new URL("/dashboard", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/register"],
};