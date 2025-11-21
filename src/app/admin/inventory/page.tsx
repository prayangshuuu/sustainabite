// src/app/admin/inventory/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { deleteInventoryItem } from '@/app/actions/admin-actions';

export const dynamic = 'force-dynamic';

async function getInventoryItems() {
    return await prisma.inventoryItem.findMany({
        orderBy: { addedAt: 'desc' },
        include: { user: { select: { fullName: true } } },
    });
}

const ActionButton = ({ href, children }: { href: string, children: React.ReactNode }) => (
    <Link href={href}>
        <Button variant="outline" size="sm" className="border-2 border-border rounded-none shadow-sm hover:shadow-md">
            {children}
        </Button>
    </Link>
);

const DeleteButton = ({ id }: { id: string }) => (
    <form action={deleteInventoryItem.bind(null, id)}>
        <Button variant="outline" size="sm" type="submit" className="border-2 border-destructive text-destructive rounded-none shadow-sm hover:shadow-md hover:bg-destructive hover:text-destructive-foreground">
            <Trash2 className="w-4 h-4" />
        </Button>
    </form>
);

export default async function AdminInventoryPage() {
    const items = await getInventoryItems();

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <PageHeader
                    title="Global Inventory Management"
                    subtitle={`A total of ${items.length} items found across all users.`}
                />
                <Link href="/admin/inventory/create">
                    <Button className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                        <PlusCircle className="w-5 h-5 mr-2" />
                        Create Item
                    </Button>
                </Link>
            </div>

            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/10 border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Item Name</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">User</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Category</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Quantity</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Expiry Date</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.id} className="border-b-2 border-border/20 last:border-b-0 hover:bg-muted/10">
                                    <td className="p-4 font-medium text-foreground">{item.name}</td>
                                    <td className="p-4 text-muted-foreground">{item.user.fullName}</td>
                                    <td className="p-4 text-muted-foreground">{item.category}</td>
                                    <td className="p-4 font-medium text-foreground">{item.quantity} {item.unit}</td>
                                    <td className="p-4 text-muted-foreground">{new Date(item.expiryDate).toLocaleDateString()}</td>
                                    <td className="p-4 flex justify-end gap-2">
                                        <ActionButton href={`/admin/inventory/edit/${item.id}`}>
                                            <Edit className="w-4 h-4" />
                                        </ActionButton>
                                        <DeleteButton id={item.id} />
                                    </td>
                                </tr>
                            ))}
                             {items.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-12 text-center border-t-2 border-border/20">
                                        <p className="font-bold text-muted-foreground">No inventory items found for any user.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}