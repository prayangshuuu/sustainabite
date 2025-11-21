// src/app/admin/foods/create/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { createFoodReference } from '@/app/actions/admin-actions';

export const dynamic = 'force-dynamic';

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

export default function CreateFoodPage() {
    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                 <Link href="/admin/foods">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none shadow-sm hover:shadow-md">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Create New Food Item"
                    subtitle="Add a new item to the food reference database."
                />
            </div>

            <FormWrapper>
                <form action={createFoodReference} className="space-y-6">
                    <FormInput
                        label="Food Name"
                        name="name"
                        type="text"
                        placeholder="e.g., Organic Eggs"
                        required
                    />
                    <FormInput
                        label="Category"
                        name="category"
                        type="text"
                        placeholder="e.g., Dairy"
                        required
                    />
                    <FormInput
                        label="Typical Expiry (in days)"
                        name="typicalExpiry"
                        type="number"
                        placeholder="e.g., 21"
                        required
                    />
                    <FormInput
                        label="Cost Per Unit ($)"
                        name="costPerUnit"
                        type="number"
                        step="0.01"
                        placeholder="e.g., 4.99"
                        required
                    />

                    <FormActions>
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Create Food Item
                        </Button>
                    </FormActions>
                </form>
            </FormWrapper>
        </div>
    );
}