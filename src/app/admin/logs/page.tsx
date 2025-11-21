// src/app/admin/logs/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { deleteLog } from '@/app/actions/admin-actions';

async function getLogs() {
    return await prisma.consumptionLog.findMany({
        orderBy: { loggedAt: 'desc' },
        include: { user: true },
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
    <form action={deleteLog.bind(null, id)}>
        <Button variant="outline" size="sm" type="submit" className="border-2 border-destructive text-destructive rounded-none shadow-sm hover:shadow-md hover:bg-destructive hover:text-destructive-foreground">
            <Trash2 className="w-4 h-4" />
        </Button>
    </form>
);

export default async function AdminLogsPage() {
    const logs = await getLogs();

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <PageHeader
                    title="Log Management"
                    subtitle={`A total of ${logs.length} consumption logs found.`}
                />
                <Link href="/admin/logs/create">
                    <Button className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                        <PlusCircle className="w-5 h-5 mr-2" />
                        Create Log
                    </Button>
                </Link>
            </div>

            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/10 border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">User</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Item Name</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Category</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Quantity</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Logged At</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((log) => (
                                <tr key={log.id} className="border-b-2 border-border/20 last:border-b-0 hover:bg-muted/10">
                                    <td className="p-4 font-medium text-foreground">{log.user.fullName}</td>
                                    <td className="p-4 text-muted-foreground">{log.itemName}</td>
                                    <td className="p-4 text-muted-foreground">{log.category}</td>
                                    <td className="p-4 text-muted-foreground">{log.quantity}</td>
                                    <td className="p-4 text-muted-foreground">{new Date(log.loggedAt).toLocaleString()}</td>
                                    <td className="p-4 flex justify-end gap-2">
                                        <ActionButton href={`/admin/logs/edit/${log.id}`}>
                                            <Edit className="w-4 h-4" />
                                        </ActionButton>
                                        <DeleteButton id={log.id} />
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