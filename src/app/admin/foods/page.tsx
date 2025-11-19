import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getAllFoods, addFoodReference, deleteFoodReference } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { ArrowLeft, Trash2, Plus, Edit } from "lucide-react";

export default async function AdminFoodPage() {
    const foods = await getAllFoods();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader title="Food Database" subtitle="Manage standard food items for autocomplete.">
                    <Link href="/admin">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-card">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back
                        </Button>
                    </Link>
                </PageHeader>

                <div className="grid lg:grid-cols-3 gap-8">

                    {/* ADD NEW FORM */}
                    <div className="lg:col-span-1">
                        <div className="bg-card border-2 border-border p-6 shadow-lg sticky top-24 rounded-none">
                            <h2 className="text-xl font-bold border-b-2 border-border pb-4 mb-6 flex items-center gap-2 uppercase text-foreground">
                                <Plus className="w-5 h-5"/> Add Standard Item
                            </h2>
                            <form action={addFoodReference} className="space-y-4">
                                <FormInput label="Item Name" name="name" required />

                                <div className="space-y-2">
                                    <label className="font-bold text-sm uppercase tracking-wide text-foreground">Category</label>
                                    <select name="category" className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary">
                                        <option value="Dairy">Dairy</option>
                                        <option value="Vegetable">Vegetable</option>
                                        <option value="Fruit">Fruit</option>
                                        <option value="Grain">Grain</option>
                                        <option value="Protein">Protein</option>
                                        <option value="Pantry">Pantry</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="Expiry (Days)" name="typicalExpiry" type="number" required />
                                    <FormInput label="Avg Cost ($)" name="costPerUnit" type="number" step="0.01" required />
                                </div>

                                <Button className="w-full h-12 bg-foreground text-background border-2 border-border rounded-none font-bold hover:bg-primary hover:text-primary-foreground transition-colors shadow-sm">
                                    ADD TO DB
                                </Button>
                            </form>
                        </div>
                    </div>

                    {/* LIST */}
                    <div className="lg:col-span-2 space-y-3">
                        {foods.map((food) => (
                            <div key={food.id} className="flex items-center justify-between bg-card border-2 border-border p-4 hover:bg-accent/10 transition-colors shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-muted/20 border-2 border-border flex items-center justify-center font-bold text-foreground">
                                        {food.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold leading-none text-lg text-foreground">{food.name}</p>
                                        <p className="text-xs text-muted-foreground font-bold uppercase mt-1 tracking-wide">
                                            {food.category} • {food.typicalExpiry} Days • ${food.costPerUnit}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Link href={`/admin/foods/${food.id}`}>
                                        <Button size="icon" className="h-9 w-9 bg-background text-foreground border-2 border-border rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all">
                                            <Edit className="w-4 h-4"/>
                                        </Button>
                                    </Link>
                                    <form action={deleteFoodReference}>
                                        <input type="hidden" name="id" value={food.id} />
                                        <Button size="icon" variant="destructive" className="h-9 w-9 border-2 border-border rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all">
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}