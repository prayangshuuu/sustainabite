import { redirect } from "next/navigation";
import { getWasteEstimatorData } from "@/app/actions/waste-estimator-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/layout/PageHeader";
import WasteEstimatorClient from "./WasteEstimatorClient";

export default async function WasteEstimatorPage() {
    const data = await getWasteEstimatorData();
    if (!data?.userName) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={data.userName} />
            <main className="container mx-auto p-4 md:p-8 flex-1 space-y-6">
                <PageHeader
                    title="AI Waste Estimation"
                    subtitle="Estimate how much food and money you’re wasting, and see smarter ways to cut it down."
                />
                <WasteEstimatorClient initialData={data} />
            </main>
            <Footer />
        </div>
    );
}

