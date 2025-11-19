import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getFoodById, updateFoodReference } from "@/app/actions/admin-actions";
import { ArrowLeft, Save, Database } from "lucide-react";

export default async function EditFoodPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const food = await getFoodById(id);

    if (!food) return <div>Food not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans p-8 flex justify-center items-center">
            <div className="w-full max-w-lg">

                <div className="mb-6 flex justify-between items-center">
                    <Link href="/admin/foods">
                        <Button variant="outline" className="border-2 border-black rounded-none font-bold bg-white shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> CANCEL
                        </Button>
                    </Link>
                    <h1 className="text-2xl font-head font-black uppercase">Edit Food Item</h1>
                </div>

                <div className="border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8">
                    <div className="flex items-center gap-4 mb-6 border-b-2 border-black pb-4">
                        <div className="w-12 h-12 bg-primary border-2 border-black flex items-center justify-center">
                            <Database className="w-6 h-6"/>
                        </div>
                        <h2 className="text-xl font-bold">Item: {food.name}</h2>
                    </div>

                    <form action={updateFoodReference} className="space-y-4">
                        <input type="hidden" name="id" value={food.id} />

                        <div>
                            <label className="font-bold text-sm uppercase">Name</label>
                            <input name="name" defaultValue={food.name} required className="w-full border-2 border-black p-3 rounded-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary outline-none"/>
                        </div>

                        <div>
                            <label className="font-bold text-sm uppercase">Category</label>
                            <select name="category" defaultValue={food.category} className="w-full border-2 border-black p-3 rounded-none bg-white">
                                <option value="Dairy">Dairy</option>
                                <option value="Vegetable">Vegetable</option>
                                <option value="Fruit">Fruit</option>
                                <option value="Grain">Grain</option>
                                <option value="Protein">Protein</option>
                                <option value="Pantry">Pantry</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="font-bold text-sm uppercase">Expiry (Days)</label>
                                <input name="typicalExpiry" type="number" defaultValue={food.typicalExpiry} required className="w-full border-2 border-black p-3 rounded-none bg-gray-50"/>
                            </div>
                            <div>
                                <label className="font-bold text-sm uppercase">Avg Cost ($)</label>
                                <input name="costPerUnit" type="number" step="0.01" defaultValue={food.costPerUnit} required className="w-full border-2 border-black p-3 rounded-none bg-gray-50"/>
                            </div>
                        </div>

                        <Button className="w-full h-12 bg-black text-white border-2 border-black rounded-none font-bold uppercase hover:bg-primary hover:text-black transition-colors shadow-sm mt-2">
                            <Save className="mr-2 w-4 h-4"/> Update Database
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}