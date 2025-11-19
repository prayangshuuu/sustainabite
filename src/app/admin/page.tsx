import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { getAdminStats } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Users, BookOpen, Database, Activity, ArrowRight, Camera } from "lucide-react";

export default async function AdminDashboard() {
    const stats = await getAdminStats();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="System Overview"
                    subtitle="Real-time metrics and management modules."
                />

                {/* --- STATS CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    <Card className="p-6 border-2 border-border bg-accent shadow-md rounded-none">
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <Users className="w-5 h-5"/> <span className="font-bold text-xs uppercase tracking-widest">Users</span>
                        </div>
                        <p className="text-5xl font-head font-black text-foreground">{stats.userCount}</p>
                    </Card>
                    <Card className="p-6 border-2 border-border bg-card shadow-md rounded-none">
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <BookOpen className="w-5 h-5"/> <span className="font-bold text-xs uppercase tracking-widest">Resources</span>
                        </div>
                        <p className="text-5xl font-head font-black text-foreground">{stats.resourceCount}</p>
                    </Card>
                    <Card className="p-6 border-2 border-border bg-card shadow-md rounded-none">
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <Database className="w-5 h-5"/> <span className="font-bold text-xs uppercase tracking-widest">Food DB</span>
                        </div>
                        <p className="text-5xl font-head font-black text-foreground">{stats.foodRefCount}</p>
                    </Card>
                    <Card className="p-6 border-2 border-border bg-card shadow-md rounded-none">
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <Activity className="w-5 h-5"/> <span className="font-bold text-xs uppercase tracking-widest">Logs</span>
                        </div>
                        <p className="text-5xl font-head font-black text-foreground">{stats.logsCount}</p>
                    </Card>
                </div>

                {/* --- MODULES --- */}
                <h2 className="font-head font-black text-3xl uppercase mb-6 tracking-tight border-b-2 border-border pb-4 text-foreground">
                    Management Modules
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* User Control */}
                    <Card className="p-8 border-2 border-border bg-card shadow-lg flex flex-col hover:shadow-xl transition-all rounded-none">
                        <div className="flex items-start justify-between mb-4">
                            <div className="bg-foreground text-background p-3 border-2 border-border">
                                <Users className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-2xl font-head font-black uppercase mb-2 text-foreground">User Registry</h3>
                        <p className="text-muted-foreground mb-8 font-medium flex-1 leading-relaxed">
                            Access global user registry. Modify role permissions and manage account deletion policies.
                        </p>
                        <Link href="/admin/users">
                            <Button className="w-full h-12 border-2 border-border bg-primary text-primary-foreground font-bold rounded-none hover:bg-primary-hover shadow-sm transition-colors">
                                MANAGE USERS <ArrowRight className="ml-2 w-4 h-4"/>
                            </Button>
                        </Link>
                    </Card>

                    {/* AI Scan Processor */}
                    <Card className="p-8 border-2 border-border bg-foreground text-background shadow-lg flex flex-col hover:shadow-xl transition-all rounded-none relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-destructive text-destructive-foreground px-3 py-1 text-xs font-bold border-l-2 border-b-2 border-background">
                            ACTION REQUIRED
                        </div>
                        <div className="flex items-start justify-between mb-4">
                            <div className="bg-background text-foreground p-3 border-2 border-background">
                                <Camera className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-2xl font-head font-black uppercase mb-2 text-primary">Scan Queue</h3>
                        <p className="text-gray-400 mb-8 font-medium flex-1 leading-relaxed">
                            Manual intervention queue for receipt processing. Identify items and sync to user inventories.
                        </p>
                        <Link href="/admin/scans">
                            <Button className="w-full h-12 border-2 border-background bg-transparent text-background font-bold rounded-none hover:bg-background hover:text-foreground shadow-sm transition-colors">
                                PROCESS IMAGES <ArrowRight className="ml-2 w-4 h-4"/>
                            </Button>
                        </Link>
                    </Card>

                    {/* Resource Control */}
                    <Card className="p-8 border-2 border-border bg-card shadow-lg flex flex-col hover:shadow-xl transition-all rounded-none">
                        <div className="flex items-start justify-between mb-4">
                            <div className="bg-foreground text-background p-3 border-2 border-border">
                                <BookOpen className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-2xl font-head font-black uppercase mb-2 text-foreground">Content CMS</h3>
                        <p className="text-muted-foreground mb-8 font-medium flex-1 leading-relaxed">
                            Create, Edit, and Delete sustainability tips. Changes reflect immediately on the public Resources page.
                        </p>
                        <Link href="/admin/resources">
                            <Button className="w-full h-12 border-2 border-border bg-primary text-primary-foreground font-bold rounded-none hover:bg-primary-hover shadow-sm transition-colors">
                                MANAGE CONTENT <ArrowRight className="ml-2 w-4 h-4"/>
                            </Button>
                        </Link>
                    </Card>

                    {/* Food Database */}
                    <Card className="p-8 border-2 border-border bg-card shadow-lg flex flex-col hover:shadow-xl transition-all rounded-none">
                        <div className="flex items-start justify-between mb-4">
                            <div className="bg-foreground text-background p-3 border-2 border-border">
                                <Database className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-2xl font-head font-black uppercase mb-2 text-foreground">Food Database</h3>
                        <p className="text-muted-foreground mb-8 font-medium flex-1 leading-relaxed">
                            Configure standard food items, average costs, and expiration logic used for autocomplete services.
                        </p>
                        <Link href="/admin/foods">
                            <Button className="w-full h-12 border-2 border-border bg-primary text-primary-foreground font-bold rounded-none hover:bg-primary-hover shadow-sm transition-colors">
                                CONFIGURE DB <ArrowRight className="ml-2 w-4 h-4"/>
                            </Button>
                        </Link>
                    </Card>

                </div>
            </main>
            <Footer />
        </div>
    );
}