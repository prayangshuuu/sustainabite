import { redirect } from "next/navigation";
import { getUserData } from "@/app/actions/dashboard-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/layout/PageHeader";
import NourishBotClient from "./NourishBotClient";

export default async function NourishBotPage() {
    const data = await getUserData();
    if (!data?.user) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={data.user.fullName} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="NourishBot"
                    subtitle="An AI assistant to reduce food waste, balance nutrition, and plan budget-friendly meals."
                />
                <NourishBotClient userName={data.user.fullName} />
            </main>
            <Footer />
        </div>
    );
}

