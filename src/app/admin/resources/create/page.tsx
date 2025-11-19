// src/app/admin/resources/create/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { createResource } from '@/app/actions/admin-actions';

export default function CreateResourcePage() {
    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                 <Link href="/admin/resources">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Create New Resource"
                    subtitle="Add a new article, tip, or guide to the Sustainability Hub."
                />
            </div>

            <Card className="border-2 border-border shadow-md rounded-none bg-card p-8 max-w-2xl">
                <form action={createResource} className="space-y-6">
                    <FormInput
                        label="Title"
                        name="title"
                        type="text"
                        placeholder="e.g., 10 Ways to Use Leftover Bread"
                        required
                    />
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground block">Description</label>
                        <textarea
                            name="description"
                            rows={4}
                            className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                            placeholder="A short summary of the resource..."
                            required
                        ></textarea>
                    </div>
                    <FormInput
                        label="URL"
                        name="url"
                        type="url"
                        placeholder="https://example.com/article"
                    />
                    <FormInput
                        label="Category"
                        name="category"
                        type="text"
                        placeholder="e.g., Kitchen Hacks, Budgeting"
                        required
                    />
                    <FormInput
                        label="Type"
                        name="type"
                        type="text"
                        placeholder="e.g., Article, Video, Guide"
                        required
                    />

                    <div className="flex justify-end">
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Create Resource
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}