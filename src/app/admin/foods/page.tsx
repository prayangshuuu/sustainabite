// src/app/admin/foods/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { deleteFoodReference } from '@/app/actions/admin-actions';

async function getFoods() {
    return await prisma.foodReference.findMany({
        orderBy: { name: 'asc' },
    });
}

export default async function AdminFoodsPage() {
    const foods = await getFoods();

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <PageHeader
                    title="Food Reference Management"
                    subtitle={`A total of ${foods.length} food items found.`}
                />
                <Link href="/admin/foods/create">
                    <Button className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                        <PlusCircle className="w-5 h-5 mr-2" />
                        Create Food Item
                    </Button>
                </Link>
            </div>

            <Card className="border-2 border-border shadow-md rounded-none bg-card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/30 border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Name</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Category</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Typical Expiry (Days)</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Cost Per Unit</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {foods.map((food) => (
                                <tr key={food.id} className="border-b-2 border-border/30 hover:bg-muted/10">
                                    <td className="p-4 font-medium text-foreground">{food.name}</td>
                                    <td className="p-4 text-muted-foreground">{food.category}</td>
                                    <td className="p-4 text-muted-foreground">{food.typicalExpiry}</td>
                                    <td className="p-4 text-muted-foreground">${food.costPerUnit.toFixed(2)}</td>
                                    <td className="p-4 flex justify-end gap-2">
                                        <Link href={`/admin/foods/edit/${food.id}`}>
                                            <Button variant="outline" size="sm" className="border-2 border-border rounded-none">
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                        <form action={deleteFoodReference.bind(null, food.id)}>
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