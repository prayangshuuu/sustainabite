// src/app/admin/users/create/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { createUserByAdmin } from '@/app/actions/admin-actions';

export default function CreateUserPage() {
    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                 <Link href="/admin/users">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Create New User"
                    subtitle="Set up a new user account with a temporary password."
                />
            </div>

            <Card className="border-2 border-border shadow-md rounded-none bg-card p-8 max-w-2xl">
                <form action={createUserByAdmin} className="space-y-6">
                    <FormInput
                        label="Full Name"
                        name="fullName"
                        type="text"
                        placeholder="John Doe"
                        required
                    />
                    <FormInput
                        label="Email Address"
                        name="email"
                        type="email"
                        placeholder="name@example.com"
                        required
                    />
                    <FormInput
                        label="Temporary Password"
                        name="password"
                        type="text"
                        placeholder="A strong temporary password"
                        required
                    />
                    
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Role</label>
                        <select 
                            name="role"
                            required
                            className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                        >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                        </select>
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Create User Account
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}