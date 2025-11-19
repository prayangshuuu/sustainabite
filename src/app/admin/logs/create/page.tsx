// src/app/admin/logs/create/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { createLogByAdmin } from '@/app/actions/admin-actions';

async function getUsers() {
    return await prisma.user.findMany({
        select: { id: true, fullName: true, email: true },
        orderBy: { fullName: 'asc' },
    });
}

export default async function CreateLogPage() {
    const users = await getUsers();

    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                 <Link href="/admin/logs">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Create New Log"
                    subtitle="Manually create a consumption log for a user."
                />
            </div>

            <Card className="border-2 border-border shadow-md rounded-none bg-card p-8 max-w-2xl">
                <form action={createLogByAdmin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Assign to User</label>
                        <select 
                            name="userId"
                            required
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
                        name="itemName"
                        type="text"
                        placeholder="e.g., Apples, Bread"
                        required
                    />
                    <FormInput
                        label="Category"
                        name="category"
                        type="text"
                        placeholder="e.g., Fruit, Bakery"
                        required
                    />
                    <FormInput
                        label="Quantity"
                        name="quantity"
                        type="number"
                        placeholder="1"
                        required
                    />

                    <div className="flex justify-end">
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Create Log Record
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}