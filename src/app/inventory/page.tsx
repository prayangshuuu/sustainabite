// src/app/inventory/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { PlusCircle, Edit, Trash2, Zap } from 'lucide-react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { endOfDay, addDays, differenceInDays } from 'date-fns';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { logConsumption } from '@/app/actions/dashboard-actions';

async function getInventory(userId: string, filter?: string) {
    const whereClause: any = { userId };

    if (filter === 'expiring') {
        whereClause.expiryDate = {
            lte: endOfDay(addDays(new Date(), 3)),
        };
    }

    return await prisma.inventoryItem.findMany({
        where: whereClause,
        orderBy: { expiryDate: 'asc' },
    });
}

const getExpiryBadge = (expiryDate: Date) => {
    const today = new Date();
    const daysLeft = differenceInDays(expiryDate, today);

    if (daysLeft < 0) {
        return <span className="text-xs font-bold text-destructive">EXPIRED</span>;
    }
    if (daysLeft <= 3) {
        return <span className="text-xs font-bold text-yellow-600">{daysLeft} days left</span>;
    }
    return <span className="text-xs font-bold text-muted-foreground">{new Date(expiryDate).toLocaleDateString()}</span>;
};

export default async function InventoryPage({ searchParams }: { searchParams: { filter?: string } }) {
    const session = await getSession();
    if (!session?.userId) {
        redirect('/login');
    }

    const inventory = await getInventory(session.userId, searchParams.filter);
    const isFilteringExpiring = searchParams.filter === 'expiring';

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={session.fullName || 'User'} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <div className="flex justify-between items-center mb-8">
                    <PageHeader
                        title="My Inventory"
                        subtitle={`You have ${inventory.length} items.`}
                    />
                    <div className="flex gap-4">
                         <Link href={isFilteringExpiring ? "/inventory" : "/inventory?filter=expiring"}>
                            <Button variant={isFilteringExpiring ? "default" : "outline"} className="border-2 border-border rounded-none font-bold shadow-md">
                                <Zap className="w-5 h-5 mr-2" />
                                {isFilteringExpiring ? "Show All" : "Expiring Soon"}
                            </Button>
                        </Link>
                        <Link href="/inventory/add">
                            <Button className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                                <PlusCircle className="w-5 h-5 mr-2" />
                                Add Item
                            </Button>
                        </Link>
                    </div>
                </div>

                <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-muted/10 border-b-2 border-border">
                                <tr>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Item</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Category</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Quantity</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Expiry</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inventory.map((item) => (
                                    <tr key={item.id} className="border-b-2 border-border/20 last:border-b-0 hover:bg-muted/10">
                                        <td className="p-4 font-medium text-foreground">{item.name}</td>
                                        <td className="p-4 text-muted-foreground">{item.category}</td>
                                        <td className="p-4 font-medium text-foreground">{item.quantity} {item.unit}</td>
                                        <td className="p-4">{getExpiryBadge(item.expiryDate)}</td>
                                        <td className="p-4 flex justify-end gap-2">
                                            <form action={logConsumption}>
                                                <input type="hidden" name="itemId" value={item.id} />
                                                <input type="hidden" name="itemName" value={item.name} />
                                                <input type="hidden" name="category" value={item.category} />
                                                <input type="hidden" name="quantity" value={item.quantity} />
                                                <Button size="sm" variant="outline" className="border-2 border-border rounded-none" title="Consume Item">
                                                    <Utensils className="w-4 h-4" />
                                                </Button>
                                            </form>
                                            <Button variant="destructive" size="sm" className="border-2 border-border rounded-none">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                                 {inventory.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-12 text-center border-t-2 border-border/20">
                                            <p className="font-bold text-muted-foreground">
                                                {isFilteringExpiring ? "No items are expiring soon!" : "Your inventory is empty."}
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </main>
            <Footer />
        </div>
    );
}