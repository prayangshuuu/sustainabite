// src/app/admin/scans/create/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { createScanByAdmin } from '@/app/actions/admin-actions';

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

export default async function CreateScanPage() {
    const users = await getUsers();

    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                 <Link href="/admin/scans">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none shadow-sm hover:shadow-md">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Create New Scan"
                    subtitle="Manually create a scan record and assign it to a user."
                />
            </div>

            <FormWrapper>
                <form action={createScanByAdmin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Assign to User</label>
                        <select 
                            name="userId"
                            required
                            defaultValue="" // **THE FIX**: Set the default value on the select tag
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
                        label="Image URL"
                        name="imageUrl"
                        type="url"
                        placeholder="https://example.com/image.jpg"
                        required
                    />
                    
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Status</label>
                        <select 
                            name="status"
                            required
                            defaultValue="pending"
                            className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                        >
                            <option value="pending">Pending</option>
                            <option value="processed">Processed</option>
                            <option value="failed">Failed</option>
                        </select>
                    </div>

                    <FormActions>
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Create Scan Record
                        </Button>
                    </FormActions>
                </form>
            </FormWrapper>
        </div>
    );
}