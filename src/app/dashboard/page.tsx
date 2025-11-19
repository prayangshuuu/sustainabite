import { Button } from "@/components/retroui/Button";
import { logout } from "@/lib/auth";

export default function Dashboard() {
    return (
        <div className="p-8 font-sans bg-background min-h-screen">
            <div className="border-2 border-black bg-white p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <h1 className="text-4xl font-head font-black uppercase mb-4">User Dashboard</h1>
                <p className="text-xl mb-6">Welcome, Eco-Warrior! This is your personal food command center.</p>

                <form action={async () => {
                    "use server";
                    await logout();
                }}>
                    <Button variant="destructive" className="border-2 border-black shadow-sm rounded-none font-bold">
                        LOGOUT
                    </Button>
                </form>
            </div>
        </div>
    );
}