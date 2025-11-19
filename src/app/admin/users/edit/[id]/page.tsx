// src/app/admin/users/edit/[id]/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { updateUserByAdmin } from '@/app/actions/admin-actions';

async function getUser(id: string) {
    // Prevent Prisma error by checking for ID first.
    if (!id) {
        return null;
    }
    const user = await prisma.user.findUnique({ where: { id } });
    return user;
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

export default async function EditUserPage({ params }: { params: { id: string } }) {
    const user = await getUser(params.id);

    // **THE FIX**: Handle the notFound() call here, in the page component.
    // This ensures it only runs on an actual user request, not during build/pre-render checks.
    if (!user) {
        notFound();
    }

    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                 <Link href="/admin/users">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none shadow-sm hover:shadow-md">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Edit User"
                    subtitle={`Updating profile for ${user.fullName}`}
                />
            </div>

            <FormWrapper>
                <form action={updateUserByAdmin} className="space-y-6">
                    <input type="hidden" name="id" value={user.id} />
                    
                    <FormInput
                        label="Full Name"
                        name="fullName"
                        type="text"
                        defaultValue={user.fullName}
                        required
                    />
                    <FormInput
                        label="Email Address"
                        name="email"
                        type="email"
                        defaultValue={user.email}
                        required
                    />
                    <FormInput
                        label="New Password (Optional)"
                        name="password"
                        type="text"
                        placeholder="Leave blank to keep current password"
                    />
                    
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Role</label>
                        <select 
                            name="role"
                            required
                            defaultValue={user.role}
                            className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                        >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                        </select>
                    </div>

                    <FormActions>
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Update User Account
                        </Button>
                    </FormActions>
                </form>
            </FormWrapper>
        </div>
    );
}