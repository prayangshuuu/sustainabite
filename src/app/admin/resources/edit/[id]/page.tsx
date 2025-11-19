// src/app/admin/resources/edit/[id]/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { updateResource } from '@/app/actions/admin-actions';

async function getResource(id: string) {
    const resource = await prisma.resource.findUnique({ where: { id } });
    if (!resource) notFound();
    return resource;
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

export default async function EditResourcePage({ params }: { params: { id: string } }) {
    const resource = await getResource(params.id);

    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                 <Link href="/admin/resources">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none shadow-sm hover:shadow-md">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Edit Resource"
                    subtitle={`Updating resource: ${resource.title}`}
                />
            </div>

            <FormWrapper>
                <form action={updateResource} className="space-y-6">
                    <input type="hidden" name="id" value={resource.id} />
                    
                    <FormInput
                        label="Title"
                        name="title"
                        type="text"
                        defaultValue={resource.title}
                        required
                    />
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Description</label>
                        <textarea
                            name="description"
                            rows={4}
                            className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                            defaultValue={resource.description}
                            required
                        ></textarea>
                    </div>
                    <FormInput
                        label="URL"
                        name="url"
                        type="url"
                        defaultValue={resource.url || ''}
                    />
                    <FormInput
                        label="Category"
                        name="category"
                        type="text"
                        defaultValue={resource.category}
                        required
                    />
                    <FormInput
                        label="Type"
                        name="type"
                        type="text"
                        defaultValue={resource.type}
                        required
                    />

                    <FormActions>
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Update Resource
                        </Button>
                    </FormActions>
                </form>
            </FormWrapper>
        </div>
    );
}