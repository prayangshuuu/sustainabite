// src/app/dashboard/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { getUserData, addToInventory, logConsumption } from "@/app/actions/dashboard-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Plus, Upload, Utensils, ArrowRight, Leaf, BarChart, List, Zap, PlusCircle } from "lucide-react";

const StatCard = ({ title, value, icon, href }: { title: string, value: string | number, icon: React.ReactNode, href: string }) => (
    <Link href={href} className="block group">
        <Card className="border-2 border-border shadow-lg rounded-none bg-card p-6 flex flex-col justify-between h-full transition-all group-hover:-translate-y-1 group-hover:shadow-xl">
            <div className="flex justify-between items-start">
                <p className="text-sm font-bold uppercase text-muted-foreground">{title}</p>
                <div className="w-10 h-10 bg-primary border-2 border-border flex items-center justify-center flex-shrink-0 transition-transform group-hover:rotate-6">
                    {icon}
                </div>
            </div>
            <p className="text-5xl font-head font-bold text-foreground mt-4">{value}</p>
        </Card>
    </Link>
);

export default async function Dashboard() {
    const data = await getUserData();

    if (!data || !data.user) {
        return (
             <div className="min-h-screen bg-background font-sans flex flex-col">
                <UserNavbar userName="Guest" />
                <main className="container mx-auto p-4 md:p-8 flex-1 text-center"><p>Loading...</p></main>
                <Footer />
            </div>
        );
    }

    const { user, stats, inventory = [], logs = [], resources = [] } = data;

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={user.fullName} />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader title={`Welcome, ${user.fullName.split(' ')[0]}!`} subtitle="This is your command center for fighting food waste." />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <StatCard title="Items in Inventory" value={stats?.inventoryCount || 0} icon={<List className="w-5 h-5 text-primary-foreground" />} href="/inventory" />
                    <StatCard title="Expiring Soon" value={stats?.expiringSoonCount || 0} icon={<Zap className="w-5 h-5 text-primary-foreground" />} href="/inventory?filter=expiring" />
                    <StatCard title="Items Consumed" value={stats?.consumedCount || 0} icon={<BarChart className="w-5 h-5 text-primary-foreground" />} href="/logs" />
                    <StatCard title="Money Saved" value={`$${stats?.moneySaved.toFixed(2) || '0.00'}`} icon={<BarChart className="w-5 h-5 text-primary-foreground" />} href="/logs" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex justify-between items-center border-b-2 border-border pb-4">
                            <h2 className="text-2xl font-head font-black uppercase tracking-tight text-foreground">My Inventory</h2>
                            <Link href="/inventory/add">
                                <Button className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                                    <PlusCircle className="w-5 h-5 mr-2" />
                                    Add Item
                                </Button>
                            </Link>
                        </div>

                        <Card className="border-2 border-border p-6 bg-card rounded-none shadow-md">
                            <h4 className="font-bold mb-4 flex items-center gap-2 uppercase tracking-wide text-sm text-foreground">
                                <Plus className="w-4 h-4"/> Quick Add
                            </h4>
                            <form action={addToInventory} className="grid grid-cols-12 gap-3">
                                <input name="name" placeholder="Item Name" required className="col-span-12 md:col-span-4 border-2 border-border px-3 py-2 rounded-none bg-background focus:outline-none focus:ring-2 focus:ring-primary text-foreground font-bold" />
                                <input name="quantity" type="number" placeholder="Qty" required className="col-span-4 md:col-span-2 border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold" />
                                <select name="unit" className="col-span-4 md:col-span-2 border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold">
                                    <option value="pcs">pcs</option>
                                    <option value="kg">kg</option>
                                    <option value="L">L</option>
                                </select>
                                <input name="expiry" type="number" placeholder="Days" required className="col-span-4 md:col-span-2 border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold" />
                                <Button className="col-span-12 md:col-span-2 bg-foreground text-background border-2 border-border rounded-none font-bold hover:bg-primary hover:text-primary-foreground transition-colors uppercase tracking-wider shadow-sm">
                                    ADD
                                </Button>
                                <input type="hidden" name="category" value="Pantry" />
                            </form>
                        </Card>

                        <div className="space-y-3">
                            {inventory.slice(0, 5).map((item) => (
                                <div key={item.id} className="group flex items-center justify-between border-2 border-border p-4 bg-card shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-muted/20 border-2 border-border flex items-center justify-center font-head font-bold text-xl text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                            {item.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg leading-none uppercase text-foreground">{item.name}</h4>
                                            <div className="flex gap-2 mt-1">
                                                <span className="text-xs font-bold bg-muted/30 px-1 border border-border text-muted-foreground">{item.category}</span>
                                                <span className="text-xs font-bold text-muted-foreground">Exp: {new Date(item.expiryDate).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <span className="font-head font-bold text-2xl text-foreground">{item.quantity} <span className="text-sm font-sans font-normal text-muted-foreground">{item.unit}</span></span>
                                        <form action={logConsumption}>
                                            <input type="hidden" name="itemId" value={item.id} />
                                            <input type="hidden" name="itemName" value={item.name} />
                                            <input type="hidden" name="category" value={item.category} />
                                            <input type="hidden" name="quantity" value="1" />
                                            <Button size="icon" variant="outline" className="border-2 border-border rounded-none h-10 w-10 hover:bg-primary hover:text-primary-foreground transition-colors" title="Consume 1">
                                                <Utensils className="w-5 h-5" />
                                            </Button>
                                        </form>
                                    </div>
                                </div>
                            ))}
                            {inventory.length === 0 && (
                                <div className="p-12 border-2 border-dashed border-muted text-muted-foreground text-center font-bold uppercase tracking-widest">
                                    No items tracked. Add something above!
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-8">
                        <Card className="border-2 border-border p-8 bg-card rounded-none shadow-lg">
                            <h3 className="font-head font-black uppercase mb-2 text-xl text-foreground">Receipt Scanner</h3>
                            <p className="text-sm font-medium mb-6 text-muted-foreground">Auto-import items from your grocery receipts using AI.</p>
                            <Link href="/scanner">
                                <Button className="w-full h-12 border-2 border-border bg-primary text-primary-foreground font-bold rounded-none hover:bg-primary/90 shadow-sm transition-all">
                                    <Upload className="mr-2 w-4 h-4"/> Launch Scanner
                                </Button>
                            </Link>
                        </Card>

                        <div className="border-2 border-border bg-card p-6 shadow-md rounded-none">
                            <h3 className="font-head font-black uppercase text-lg mb-4 border-b-2 border-border pb-2 text-foreground">Recent Logs</h3>
                            <ul className="space-y-3">
                                {logs.map((log) => (
                                    <li key={log.id} className="text-sm flex justify-between items-center">
                                        <span className="font-bold truncate text-foreground">{log.itemName}</span>
                                        <span className="text-xs font-mono bg-muted/20 px-1 border border-border text-muted-foreground">-{log.quantity}</span>
                                    </li>
                                ))}
                                {logs.length === 0 && <li className="text-xs text-muted-foreground italic">No recent activity</li>}
                            </ul>
                        </div>

                        <div className="bg-card border-2 border-border p-6 shadow-md rounded-none">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-head font-black uppercase text-lg text-foreground">Tips</h3>
                                <Link href="/resources" className="text-xs font-bold underline decoration-2 hover:text-primary text-foreground">VIEW ALL</Link>
                            </div>
                            <div className="space-y-4">
                                {resources.map((res) => (
                                    <div key={res.id} className="text-sm border-l-4 border-primary pl-3">
                                        <p className="font-bold leading-tight text-foreground">{res.title}</p>
                                        <Link href={`/resources`} className="text-[10px] uppercase font-bold text-muted-foreground hover:text-primary flex items-center mt-1">
                                            Read <ArrowRight className="w-3 h-3 ml-1"/>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}