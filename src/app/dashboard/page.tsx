// src/app/dashboard/page.tsx (Server Component Wrapper)
import { getUserData } from "@/app/actions/dashboard-actions";
import { getMyClaims } from "@/app/actions/share-actions";
import { getSystemSettings } from "@/app/actions/admin-actions"; // Import getSystemSettings
import { redirect } from "next/navigation";
import DashboardPageClient from "./DashboardPageClient";

export default async function DashboardPage() {
    const data = await getUserData();
    if (!data || !data.user) {
        redirect('/login');
    }

    const activeClaims = await getMyClaims();
    const activeClaim = activeClaims.length > 0 ? activeClaims[0] : null;

    const systemSettings = await getSystemSettings(); // Fetch system settings

    return (
        <DashboardPageClient 
            user={data.user}
            stats={data.stats}
            inventory={data.inventory}
            logs={data.logs}
            resources={data.resources}
            activeClaim={activeClaim}
            categories={data.categories || []}
            analysis={data.analysis}
            enableConsumptionAnalyzer={systemSettings.enableConsumptionAnalyzer} // Pass the setting
            sdgSummary={data.sdgSummary}
        nutrientSummary={data.nutrientSummary}
        />
    );
}