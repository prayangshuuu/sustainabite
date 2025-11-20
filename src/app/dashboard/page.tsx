// src/app/dashboard/page.tsx (Server Component Wrapper)
import { getUserData } from "@/app/actions/dashboard-actions";
import { redirect } from "next/navigation";
import DashboardPageClient from "./DashboardPageClient";

export default async function DashboardPage() {
    const data = await getUserData();

    if (!data || !data.user) {
        redirect('/login');
    }

    return (
        <DashboardPageClient 
            user={data.user}
            stats={data.stats}
            inventory={data.inventory}
            logs={data.logs}
            resources={data.resources}
        />
    );
}