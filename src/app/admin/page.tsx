import { Button } from "@/components/retroui/Button";
import { logout } from "@/lib/auth";

export default function AdminDashboard() {
    return (
        <div className="p-8 font-sans bg-accent/20 min-h-screen">
            <div className="border-2 border-black bg-white p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-4xl font-head font-black uppercase text-destructive">Admin Control</h1>
                    <form action={async () => {
                        "use server";
                        await logout();
                    }}>
                        <Button variant="outline" className="border-2 border-black shadow-sm rounded-none font-bold">
                            LOGOUT ADMIN
                        </Button>
                    </form>
                </div>
                <p className="text-xl">You have the power to manage the database and resources.</p>
            </div>
        </div>
    );
}