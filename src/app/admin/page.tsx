import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { logout } from "@/lib/auth";
import { getAdminStats } from "@/app/actions/admin-actions";
import { Users, BookOpen, Database, Activity, ShieldAlert, Settings, ArrowRight } from "lucide-react";

export default async function AdminDashboard() {
    const stats = await getAdminStats();

    return (
        <div className="min-h-screen bg-background font-sans">
            {/* --- NAVBAR (MATCHING USER DASHBOARD) --- */}
            <nav className="border-b-2 border-black bg-white p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-destructive border-2 border-black"></div>
                    <span className="font-head font-bold text-xl tracking-tight text-destructive">ADMIN CONSOLE</span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="font-bold hidden sm:inline-block">Administrator Mode 🛡️</span>
                    <form action={async () => { "use server"; await logout(); }}>
                        <Button variant="destructive" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            LOGOUT
                        </Button>
                    </form>
                </div>
            </nav>

            <div className="container mx-auto p-4 md:p-8 space-y-8">

                {/* --- STATS CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="p-4 border-2 border-black rounded-none bg-accent shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <div className="flex items-center gap-2 mb-2">
                            <Users className="w-5 h-5"/> <span className="font-bold text-sm uppercase">Total Users</span>
                        </div>
                        <p className="text-4xl font-head font-black">{stats.userCount}</p>
                    </Card>
                    <Card className="p-4 border-2 border-black rounded-none bg-blue-200 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <div className="flex items-center gap-2 mb-2">
                            <BookOpen className="w-5 h-5"/> <span className="font-bold text-sm uppercase">Resources</span>
                        </div>
                        <p className="text-4xl font-head font-black">{stats.resourceCount}</p>
                    </Card>
                    <Card className="p-4 border-2 border-black rounded-none bg-green-200 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <div className="flex items-center gap-2 mb-2">
                            <Database className="w-5 h-5"/> <span className="font-bold text-sm uppercase">Food Items</span>
                        </div>
                        <p className="text-4xl font-head font-black">{stats.foodRefCount}</p>
                    </Card>
                    <Card className="p-4 border-2 border-black rounded-none bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <div className="flex items-center gap-2 mb-2">
                            <Activity className="w-5 h-5"/> <span className="font-bold text-sm uppercase">Total Logs</span>
                        </div>
                        <p className="text-4xl font-head font-black">{stats.logsCount}</p>
                    </Card>
                </div>

                {/* --- MANAGEMENT SECTIONS --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* User Control */}
                    <Card className="p-8 border-2 border-black rounded-none bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="bg-black text-white p-2">
                                <Users className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-head font-black uppercase">User Control</h2>
                        </div>
                        <p className="text-gray-600 mb-6 font-medium">
                            Full access to edit user profiles, change passwords (reset), assign Admin roles, and delete accounts.
                        </p>
                        <Link href="/admin/users">
                            <Button className="w-full border-2 border-black bg-primary text-black font-bold rounded-none hover:bg-primary-hover h-12 shadow-sm">
                                MANAGE USERS <ArrowRight className="ml-2 w-4 h-4"/>
                            </Button>
                        </Link>
                    </Card>

                    {/* Resource Control */}
                    <Card className="p-8 border-2 border-black rounded-none bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="bg-black text-white p-2">
                                <BookOpen className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-head font-black uppercase">Knowledge Base</h2>
                        </div>
                        <p className="text-gray-600 mb-6 font-medium">
                            Create, Edit, and Delete sustainability tips. Content updates here appear live on the Resources page.
                        </p>
                        <Link href="/admin/resources">
                            <Button className="w-full border-2 border-black bg-primary text-black font-bold rounded-none hover:bg-primary-hover h-12 shadow-sm">
                                MANAGE RESOURCES <ArrowRight className="ml-2 w-4 h-4"/>
                            </Button>
                        </Link>
                    </Card>

                </div>
            </div>
        </div>
    );
}