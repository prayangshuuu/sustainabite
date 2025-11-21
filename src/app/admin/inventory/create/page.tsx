// src/app/admin/inventory/create/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { createInventoryItemByAdmin } from '@/app/actions/admin-actions';

export const dynamic = 'force-dynamic';

async function getUsers() {
    return await prisma.user.findMany({
        select: { id: true, fullName: true, email: true },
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

export default async function CreateInventoryItemPage() {
    const users = await getUsers();

    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                 <Link href="/admin/inventory">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none shadow-sm hover:shadow-md">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Create Inventory Item"
                    subtitle="Manually create an inventory item for a specific user."
                />
            </div>

            <FormWrapper>
                <form action={createInventoryItemByAdmin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Assign to User</label>
                        <select 
                            name="userId"
                            required
                            defaultValue=""
                            className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                        >
                            <option value="" disabled>Select a user...</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.fullName} ({user.email})
                                </option>
                            ))}
                        </select>
                    </div>
                    <FormInput
                        label="Item Name"
                        name="name"
                        type="text"
                        placeholder="e.g., Organic Eggs"
                        required
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormInput
                            label="Quantity"
                            name="quantity"
                            type="number"
                            placeholder="e.g., 12"
                            required
                        />
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground block">Unit</label>
                            <select name="unit" required className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner">
                                <option value="pcs">pieces</option>
                                <option value="kg">kg</option>
                                <option value="g">grams</option>
                                <option value="L">liters</option>
                                <option value="ml">ml</option>
                            </select>
                        </div>
                         <FormInput
                            label="Expires In (Days)"
                            name="expiry"
                            type="number"
                            placeholder="e.g., 14"
                            required
                        />
                    </div>
                    <FormInput
                        label="Category"
                        name="category"
                        type="text"
                        placeholder="e.g., Dairy, Pantry, Produce"
                        required
                    />
                    <FormActions>
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Create Item
                        </Button>
                    </FormActions>
                </form>
            </FormWrapper>
        </div>
    );
}