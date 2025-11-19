// src/app/admin/inventory/edit/[id]/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { updateInventoryItemByAdmin } from '@/app/actions/admin-actions';
import { format } from 'date-fns';

async function getItem(id: string) {
    if (!id) return null;
    const item = await prisma.inventoryItem.findUnique({ where: { id } });
    return item;
}

async function getUsers() {
    return await prisma.user.findMany({
        select: { id: true, fullName: true },
        orderBy: { fullName: 'asc' },
    });
}

const FormWrapper = ({ children }: { children: React.ReactNode }) => (
    <Card className="border-2 border-border shadow-xl rounded-none bg-card p-8 max-w-2xl mx-auto">
        {children}
    </Card>
);

const FormActions = ({ children }: { children: React.ReactNode }) => (
    <div className="flex justify-end pt-6 border-t-2 border-border/20">
        {children}
    </div>
);

export default async function EditInventoryItemPage({ params }: { params: { id: string } }) {
    const [item, users] = await Promise.all([getItem(params.id), getUsers()]);
    if (!item) notFound();

    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                 <Link href="/admin/inventory">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none shadow-sm hover:shadow-md">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Edit Inventory Item"
                    subtitle={`Updating item: ${item.name}`}
                />
            </div>

            <FormWrapper>
                <form action={updateInventoryItemByAdmin} className="space-y-6">
                    <input type="hidden" name="id" value={item.id} />
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Assign to User</label>
                        <select 
                            name="userId"
                            required
                            defaultValue={item.userId}
                            className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                        >
                            {users.map(user => (
                                <option key={user.id} value={user.id}>{user.fullName}</option>
                            ))}
                        </select>
                    </div>
                    <FormInput
                        label="Item Name"
                        name="name"
                        type="text"
                        defaultValue={item.name}
                        required
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormInput
                            label="Quantity"
                            name="quantity"
                            type="number"
                            defaultValue={item.quantity}
                            required
                        />
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground block">Unit</label>
                            <select name="unit" required defaultValue={item.unit} className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner">
                                <option value="pcs">pieces</option>
                                <option value="kg">kg</option>
                                <option value="g">grams</option>
                                <option value="L">liters</option>
                                <option value="ml">ml</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormInput
                            label="Category"
                            name="category"
                            type="text"
                            defaultValue={item.category}
                            required
                        />
                        <FormInput
                            label="Expiry Date"
                            name="expiryDate"
                            type="date"
                            defaultValue={format(item.expiryDate, 'yyyy-MM-dd')}
                            required
                        />
                    </div>
                    <FormActions>
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Update Item
                        </Button>
                    </FormActions>
                </form>
            </FormWrapper>
        </div>
    );
}