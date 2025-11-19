// src/app/admin/users/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { Badge } from '@/components/retroui/Badge';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { deleteUser } from '@/app/actions/admin-actions';

async function getUsers() {
    return await prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
    });
}

export default async function AdminUsersPage() {
    const users = await getUsers();

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <PageHeader
                    title="User Management"
                    subtitle={`A total of ${users.length} users found.`}
                />
                <Link href="/admin/users/create">
                    <Button className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                        <PlusCircle className="w-5 h-5 mr-2" />
                        Create User
                    </Button>
                </Link>
            </div>

            <Card className="border-2 border-border shadow-md rounded-none bg-card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/30 border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Full Name</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Email</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Role</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Joined On</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id} className="border-b-2 border-border/30 hover:bg-muted/10">
                                    <td className="p-4 font-medium text-foreground">{user.fullName}</td>
                                    <td className="p-4 text-muted-foreground">{user.email}</td>
                                    <td className="p-4">
                                        <Badge className={`rounded-none font-bold text-xs uppercase ${user.role === 'ADMIN' ? 'bg-destructive text-destructive-foreground' : 'bg-primary/20 text-primary'}`}>
                                            {user.role}
                                        </Badge>
                                    </td>
                                    <td className="p-4 text-muted-foreground">{new Date(user.createdAt).toLocaleDateString()}</td>
                                    <td className="p-4 flex justify-end gap-2">
                                        <Link href={`/admin/users/edit/${user.id}`}>
                                            <Button variant="outline" size="sm" className="border-2 border-border rounded-none">
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                        <form action={deleteUser.bind(null, user.id)}>
                                            <Button variant="destructive" size="sm" type="submit" className="border-2 border-border rounded-none">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </form>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}