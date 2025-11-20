// src/app/dashboard/DashboardPageClient.tsx
"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Plus, Upload, Utensils, ArrowRight, Leaf, BarChart, List, Zap, PlusCircle, Share2, MapPin } from "lucide-react";
import { logConsumption } from "@/app/actions/dashboard-actions";
import { DonateModal } from "@/components/share/DonateModal";
import { User, InventoryItem, ConsumptionLog, Resource } from "@prisma/client";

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

interface DashboardClientProps {
    user: User;
    stats: any;
    inventory: InventoryItem[];
    logs: ConsumptionLog[];
    resources: Resource[];
}

export default function DashboardPageClient({ user, stats, inventory, logs, resources }: DashboardClientProps) {
    const [itemToDonate, setItemToDonate] = useState<InventoryItem | null>(null);

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            {itemToDonate && <DonateModal item={itemToDonate} onClose={() => setItemToDonate(null)} />}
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

                        <div className="space-y-3">
                            {inventory.slice(0, 3).map((item) => (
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
                                    <div className="flex items-center gap-2">
                                        <span className="font-head font-bold text-2xl text-foreground hidden sm:inline">{item.quantity} <span className="text-sm font-sans font-normal text-muted-foreground">{item.unit}</span></span>
                                        <form action={logConsumption}>
                                            <input type="hidden" name="itemId" value={item.id} />
                                            <input type="hidden" name="itemName" value={item.name} />
                                            <input type="hidden" name="category" value={item.category} />
                                            <input type="hidden" name="quantity" value="1" />
                                            <Button size="icon" variant="outline" className="border-2 border-border rounded-none h-10 w-10 hover:bg-primary hover:text-primary-foreground transition-colors" title="Consume 1">
                                                <Utensils className="w-5 h-5" />
                                            </Button>
                                        </form>
                                        <Button onClick={() => setItemToDonate(item)} size="icon" variant="outline" className="border-2 border-border rounded-none h-10 w-10 hover:bg-primary hover:text-primary-foreground transition-colors" title="Share Item">
                                            <Share2 className="w-5 h-5" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {inventory.length === 0 && (
                                <div className="p-12 border-2 border-dashed border-muted text-muted-foreground text-center font-bold uppercase tracking-widest">
                                    No items tracked. Add something!
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-8">
                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <h3 className="font-head font-black uppercase mb-2 text-xl">Find Food Nearby</h3>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">Explore food shared by your local community. Your next meal could be just around the corner.</p>
                            <Link href="/share/explore">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    <MapPin className="mr-2 w-4 h-4"/> Explore Donations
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
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}