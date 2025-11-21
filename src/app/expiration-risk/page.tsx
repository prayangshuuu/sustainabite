import { redirect } from "next/navigation";
import { getUserData } from "@/app/actions/dashboard-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/layout/PageHeader";
import ExpirationRiskClient from "./ExpirationRiskClient";
import { getExpirationRiskData } from "@/app/actions/expiration-risk-actions";

export default async function ExpirationRiskPage() {
    const data = await getUserData();
    if (!data?.user) {
        redirect("/login");
    }
    const riskData = await getExpirationRiskData();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={data.user.fullName} />
            <main className="container mx-auto p-4 md:p-8 flex-1 space-y-6">
                <PageHeader
                    title="AI Expiration Risk Prediction"
                    subtitle="These items are most likely to expire soon. Use them first to reduce waste."
                />
                <ExpirationRiskClient initialData={riskData} />
            </main>
            <Footer />
        </div>
    );
}

