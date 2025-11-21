import { redirect } from "next/navigation";
import { getUserData } from "@/app/actions/dashboard-actions";
import { analyzeNutrientGapsWithInsights } from "@/app/actions/nutrient-gap-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/layout/PageHeader";
import NutrientGapsClient from "./NutrientGapsClient";

export default async function NutrientGapsPage() {
    const data = await getUserData();
    if (!data?.user) redirect("/login");
    const gaps = await analyzeNutrientGapsWithInsights();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={data.user.fullName} />
            <main className="container mx-auto p-4 md:p-8 flex-1 space-y-6">
                <PageHeader
                    title="Nutrient Gap Prediction"
                    subtitle="Based on your recent meals, here are the nutrients you may be missing. This is not medical advice."
                />
                <NutrientGapsClient initialData={gaps} />
                <p className="text-xs text-muted-foreground">
                    Guidance only—consult a professional for medical advice or dietary needs.
                </p>
            </main>
            <Footer />
        </div>
    );
}

