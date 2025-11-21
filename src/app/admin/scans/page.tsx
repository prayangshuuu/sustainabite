// src/app/admin/scans/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { Badge } from '@/components/retroui/Badge';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { deleteScan } from '@/app/actions/admin-actions';

async function getScans() {
    return await prisma.imageUpload.findMany({
        orderBy: { uploadedAt: 'desc' },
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
    <form action={deleteScan.bind(null, id)}>
        <Button variant="outline" size="sm" type="submit" className="border-2 border-destructive text-destructive rounded-none shadow-sm hover:shadow-md hover:bg-destructive hover:text-destructive-foreground">
            <Trash2 className="w-4 h-4" />
        </Button>
    </form>
);

export default async function AdminScansPage() {
    const scans = await getScans();

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <PageHeader
                    title="Scan Management"
                    subtitle={`A total of ${scans.length} scans found.`}
                />
                <Link href="/admin/scans/create">
                    <Button className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                        <PlusCircle className="w-5 h-5 mr-2" />
                        Create Scan
                    </Button>
                </Link>
            </div>

            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/10 border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">User</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Image URL</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Status</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Uploaded On</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {scans.map((scan) => (
                                <tr key={scan.id} className="border-b-2 border-border/20 last:border-b-0 hover:bg-muted/10">
                                    <td className="p-4 font-medium text-foreground">{scan.user.fullName}</td>
                                    <td className="p-4 text-muted-foreground truncate max-w-xs">
                                        <a href={scan.imageUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">
                                            View Image
                                        </a>
                                    </td>
                                    <td className="p-4">
                                        <Badge className="rounded-none font-bold text-xs uppercase bg-background border-2 border-border text-foreground">
                                            {scan.status}
                                        </Badge>
                                    </td>
                                    <td className="p-4 text-muted-foreground">{new Date(scan.uploadedAt).toLocaleDateString()}</td>
                                    <td className="p-4 flex justify-end gap-2">
                                        <ActionButton href={`/admin/scans/edit/${scan.id}`}>
                                            <Edit className="w-4 h-4" />
                                        </ActionButton>
                                        <DeleteButton id={scan.id} />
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