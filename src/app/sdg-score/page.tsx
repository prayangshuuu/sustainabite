import { redirect } from "next/navigation";
import { getUserData } from "@/app/actions/dashboard-actions";
import { getSdgScoreData } from "@/app/actions/sdg-score-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/layout/PageHeader";
import SdgScoreClient from "./SdgScoreClient";

export default async function SdgScorePage() {
    const data = await getUserData();
    if (!data?.user) {
        redirect("/login");
    }
    const sdgData = await getSdgScoreData();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={data.user.fullName} />
            <main className="container mx-auto p-4 md:p-8 flex-1 space-y-6">
                <PageHeader
                    title="SDG Impact Scoring Engine"
                    subtitle="Track your weekly progress on waste reduction and nutrition improvement."
                />
                <SdgScoreClient initialData={sdgData} />
                <p className="text-xs text-muted-foreground">
                    Scores are estimates based on your logged data and are for guidance only.
                </p>
            </main>
            <Footer />
        </div>
    );
}

