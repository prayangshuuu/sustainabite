// src/app/admin/foods/edit/[id]/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { updateFoodReference } from '@/app/actions/admin-actions';

async function getFood(id: string) {
    const food = await prisma.foodReference.findUnique({ where: { id } });
    if (!food) notFound();
    return food;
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

export default async function EditFoodPage({ params }: { params: { id: string } }) {
    const food = await getFood(params.id);

    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                 <Link href="/admin/foods">
                    <Button variant="outline" size="icon" className="border-2 border-border rounded-none shadow-sm hover:shadow-md">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <PageHeader
                    title="Edit Food Item"
                    subtitle={`Updating reference for ${food.name}`}
                />
            </div>

            <FormWrapper>
                <form action={updateFoodReference} className="space-y-6">
                    <input type="hidden" name="id" value={food.id} />
                    
                    <FormInput
                        label="Food Name"
                        name="name"
                        type="text"
                        defaultValue={food.name}
                        required
                    />
                    <FormInput
                        label="Category"
                        name="category"
                        type="text"
                        defaultValue={food.category}
                        required
                    />
                    <FormInput
                        label="Typical Expiry (in days)"
                        name="typicalExpiry"
                        type="number"
                        defaultValue={food.typicalExpiry}
                        required
                    />
                    <FormInput
                        label="Cost Per Unit ($)"
                        name="costPerUnit"
                        type="number"
                        step="0.01"
                        defaultValue={food.costPerUnit}
                        required
                    />

                    <FormActions>
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Update Food Item
                        </Button>
                    </FormActions>
                </form>
            </FormWrapper>
        </div>
    );
}