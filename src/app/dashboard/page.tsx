// src/app/dashboard/page.tsx (Server Component Wrapper)
import { getUserData } from "@/app/actions/dashboard-actions";
import { getMyClaims } from "@/app/actions/share-actions";
import { redirect } from "next/navigation";
import DashboardPageClient from "./DashboardPageClient";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
    const session = await getUserData();
    if (!session || !session.user) {
        redirect('/login');
    }

    const activeClaims = await getMyClaims();
    const activeClaim = activeClaims.length > 0 ? activeClaims[0] : null;

    return (
        <DashboardPageClient 
            user={session.user}
            stats={session.stats}
            inventory={session.inventory}
            logs={session.logs}
            resources={session.resources}
            activeClaim={activeClaim}
            categories={session.categories || []}
        />
    );
}