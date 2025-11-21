import { redirect } from "next/navigation";
import { getUserData } from "@/app/actions/dashboard-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/layout/PageHeader";
import MealOptimizerClient from "./MealOptimizerClient";

export default async function MealOptimizerPage() {
    const data = await getUserData();
    if (!data?.user) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={data.user.fullName} />
            <main className="container mx-auto p-4 md:p-8 flex-1 space-y-6">
                <PageHeader
                    title="AI Meal Optimization Engine"
                    subtitle="Get a 7-day meal plan that fits your budget, uses your inventory, and meets simple nutrition goals."
                />
                <MealOptimizerClient />
            </main>
            <Footer />
        </div>
    );
}

