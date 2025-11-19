import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getAllFoods, addFoodReference, deleteFoodReference } from "@/app/actions/admin-actions";
import { ArrowLeft, Trash2, Plus, Edit } from "lucide-react";
import { logout } from "@/lib/auth";

export default async function AdminFoodPage() {
    const foods = await getAllFoods();

    return (
        <div className="min-h-screen bg-background font-sans">
            {/* NAVBAR */}
            <nav className="border-b-2 border-black bg-white p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <Link href="/admin">
                        <Button variant="outline" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            <ArrowLeft className="w-4 h-4 mr-2"/> ADMIN HOME
                        </Button>
                    </Link>
                </div>
                <div className="font-head font-bold text-xl uppercase tracking-tight">Food Database</div>
                <form action={async () => { "use server"; await logout(); }}>
                    <Button variant="destructive" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">LOGOUT</Button>
                </form>
            </nav>

            <div className="container mx-auto p-8 grid lg:grid-cols-3 gap-8">

                {/* ADD NEW FORM */}
                <div className="lg:col-span-1">
                    <div className="bg-white border-2 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sticky top-24">
                        <h2 className="text-xl font-bold border-b-2 border-black pb-2 mb-4 flex items-center gap-2">
                            <Plus className="w-5 h-5"/> Add Standard Item
                        </h2>
                        <form action={addFoodReference} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold uppercase">Name</label>
                                <input name="name" required className="w-full border-2 border-black p-2 rounded-none bg-gray-50 outline-none focus:bg-white"/>
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase">Category</label>
                                <select name="category" className="w-full border-2 border-black p-2 rounded-none bg-white">
                                    <option value="Dairy">Dairy</option>
                                    <option value="Vegetable">Vegetable</option>
                                    <option value="Fruit">Fruit</option>
                                    <option value="Grain">Grain</option>
                                    <option value="Protein">Protein</option>
                                    <option value="Pantry">Pantry</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-xs font-bold uppercase">Expiry (Days)</label>
                                    <input name="typicalExpiry" type="number" required className="w-full border-2 border-black p-2 rounded-none bg-gray-50 outline-none"/>
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase">Avg Cost ($)</label>
                                    <input name="costPerUnit" type="number" step="0.01" required className="w-full border-2 border-black p-2 rounded-none bg-gray-50 outline-none"/>
                                </div>
                            </div>
                            <Button className="w-full bg-black text-white border-2 border-black rounded-none font-bold hover:bg-primary hover:text-black">
                                ADD TO DB
                            </Button>
                        </form>
                    </div>
                </div>

                {/* LIST */}
                <div className="lg:col-span-2 space-y-2">
                    {foods.map((food) => (
                        <div key={food.id} className="flex items-center justify-between bg-white border-2 border-black p-3 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gray-200 border-2 border-black flex items-center justify-center font-bold">
                                    {food.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold leading-none">{food.name}</p>
                                    <p className="text-xs text-gray-500 font-bold uppercase mt-1">
                                        {food.category} • {food.typicalExpiry} Days • ${food.costPerUnit}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                {/* EDIT BUTTON */}
                                <Link href={`/admin/foods/${food.id}`}>
                                    <Button size="icon" className="h-8 w-8 bg-white text-black border-2 border-black rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                                        <Edit className="w-4 h-4"/>
                                    </Button>
                                </Link>
                                {/* DELETE BUTTON */}
                                <form action={deleteFoodReference}>
                                    <input type="hidden" name="id" value={food.id} />
                                    <Button size="icon" variant="destructive" className="h-8 w-8 border-2 border-black rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                                        <Trash2 className="w-4 h-4"/>
                                    </Button>
                                </form>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}