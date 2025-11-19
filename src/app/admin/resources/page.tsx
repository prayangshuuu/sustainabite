// src/app/admin/resources/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { deleteResource } from '@/app/actions/admin-actions';

async function getResources() {
    return await prisma.resource.findMany({
        orderBy: { title: 'asc' },
    });
}

export default async function AdminResourcesPage() {
    const resources = await getResources();

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <PageHeader
                    title="Resource Management"
                    subtitle={`A total of ${resources.length} resources found.`}
                />
                <Link href="/admin/resources/create">
                    <Button className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                        <PlusCircle className="w-5 h-5 mr-2" />
                        Create Resource
                    </Button>
                </Link>
            </div>

            <Card className="border-2 border-border shadow-md rounded-none bg-card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/30 border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Title</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Category</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Type</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {resources.map((resource) => (
                                <tr key={resource.id} className="border-b-2 border-border/30 hover:bg-muted/10">
                                    <td className="p-4 font-medium text-foreground">{resource.title}</td>
                                    <td className="p-4 text-muted-foreground">{resource.category}</td>
                                    <td className="p-4 text-muted-foreground">{resource.type}</td>
                                    <td className="p-4 flex justify-end gap-2">
                                        <Link href={`/admin/resources/edit/${resource.id}`}>
                                            <Button variant="outline" size="sm" className="border-2 border-border rounded-none">
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                        <form action={deleteResource.bind(null, resource.id)}>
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