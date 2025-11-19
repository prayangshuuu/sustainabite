// lib/auth.ts
import { jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET_KEY = new TextEncoder().encode("SUSTAINABITE_SUPER_SECRET_KEY_2025");

/**
 * This is a read-only function to safely get session data on the server.
 * It is the ONLY function in this file to ensure it can be safely imported
 * by any Server Component without causing module graph conflicts.
 */
export async function getSession() {
    try {
        // THE FIX: The error message is explicit. `cookies()` is a Promise here.
        // We must `await` it to get the actual cookie store object.
        const cookieStore = await cookies();
        const sessionCookie = cookieStore.get("session")?.value;

        if (!sessionCookie) return null;

        const { payload } = await jwtVerify(sessionCookie, SECRET_KEY, {
            algorithms: ["HS256"],
        });
        
        return payload;
    } catch (error) {
        console.error("Session verification failed:", error);
        return null;
    }
}