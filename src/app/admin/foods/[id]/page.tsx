import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getFoodById, updateFoodReference } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { ArrowLeft, Save, Database } from "lucide-react";

export default async function EditFoodPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const food = await getFoodById(id);

    if (!food) return <div>Food not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1 flex justify-center items-center">
                <div className="w-full max-w-lg">
                    <div className="mb-6 flex justify-between items-center">
                        <Link href="/admin/foods">
                            <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-card shadow-sm">
                                <ArrowLeft className="mr-2 w-4 h-4"/> Cancel
                            </Button>
                        </Link>
                        <h1 className="text-2xl font-head font-black uppercase text-foreground">Edit Item</h1>
                    </div>

                    <div className="border-2 border-border bg-card shadow-xl p-8 rounded-none">
                        <div className="flex items-center gap-4 mb-6 border-b-2 border-border pb-4">
                            <div className="w-12 h-12 bg-primary border-2 border-border flex items-center justify-center text-primary-foreground">
                                <Database className="w-6 h-6"/>
                            </div>
                            <h2 className="text-xl font-bold text-foreground">Item: {food.name}</h2>
                        </div>

                        <form action={updateFoodReference} className="space-y-5">
                            <input type="hidden" name="id" value={food.id} />

                            <FormInput label="Name" name="name" defaultValue={food.name} required />

                            <div className="space-y-2">
                                <label className="font-bold text-sm uppercase tracking-wide text-foreground">Category</label>
                                <select name="category" defaultValue={food.category} className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary">
                                    <option value="Dairy">Dairy</option>
                                    <option value="Vegetable">Vegetable</option>
                                    <option value="Fruit">Fruit</option>
                                    <option value="Grain">Grain</option>
                                    <option value="Protein">Protein</option>
                                    <option value="Pantry">Pantry</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormInput label="Expiry (Days)" name="typicalExpiry" type="number" defaultValue={food.typicalExpiry} required />
                                <FormInput label="Avg Cost ($)" name="costPerUnit" type="number" step="0.01" defaultValue={food.costPerUnit} required />
                            </div>

                            <Button className="w-full h-12 bg-foreground text-background border-2 border-border rounded-none font-bold uppercase hover:bg-primary hover:text-primary-foreground transition-colors shadow-md mt-4">
                                <Save className="mr-2 w-4 h-4"/> Update Database
                            </Button>
                        </form>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}