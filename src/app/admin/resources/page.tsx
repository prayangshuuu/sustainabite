import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { addResource, deleteResource } from "@/app/actions/admin-actions";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Trash2, Plus, Edit } from "lucide-react";
import { logout } from "@/lib/auth";

export default async function AdminResourcesPage() {
    const resources = await prisma.resource.findMany({ orderBy: { category: 'asc' } });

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
                <div className="font-head font-bold text-xl uppercase tracking-tight">Resource Manager</div>
                <form action={async () => { "use server"; await logout(); }}>
                    <Button variant="destructive" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">LOGOUT</Button>
                </form>
            </nav>

            <div className="container mx-auto p-8">
                <div className="grid lg:grid-cols-3 gap-8">

                    {/* --- ADD NEW RESOURCE FORM --- */}
                    <div className="lg:col-span-1">
                        <div className="bg-white border-2 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sticky top-24">
                            <h2 className="text-xl font-bold border-b-2 border-black pb-2 mb-4 flex items-center gap-2">
                                <Plus className="w-5 h-5"/> Create New
                            </h2>
                            <form action={addResource} className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold uppercase">Title</label>
                                    <input name="title" required className="w-full border-2 border-black p-2 rounded-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary outline-none"/>
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase">Category</label>
                                    <select name="category" className="w-full border-2 border-black p-2 rounded-none bg-white">
                                        <option value="Vegetable">Vegetable</option>
                                        <option value="Fruit">Fruit</option>
                                        <option value="Dairy">Dairy</option>
                                        <option value="Grain">Grain</option>
                                        <option value="Protein">Protein</option>
                                        <option value="Waste Reduction">Waste Reduction</option>
                                        <option value="Budget">Budget</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase">Type</label>
                                    <select name="type" className="w-full border-2 border-black p-2 rounded-none bg-white">
                                        <option value="Tip">Tip</option>
                                        <option value="Article">Article</option>
                                        <option value="Video">Video</option>
                                        <option value="Recipe">Recipe</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase">Description</label>
                                    <textarea name="description" required rows={4} className="w-full border-2 border-black p-2 rounded-none bg-gray-50 focus:bg-white outline-none"/>
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase">URL (Optional)</label>
                                    <input name="url" className="w-full border-2 border-black p-2 rounded-none bg-gray-50"/>
                                </div>
                                <Button className="w-full bg-black text-white border-2 border-black rounded-none font-bold hover:bg-primary hover:text-black">
                                    SAVE RESOURCE
                                </Button>
                            </form>
                        </div>
                    </div>

                    {/* --- RESOURCE LIST --- */}
                    <div className="lg:col-span-2 space-y-4">
                        {resources.map((res) => (
                            <div key={res.id} className="bg-white border-2 border-black p-4 shadow-sm hover:shadow-md transition-all flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="bg-primary px-2 py-0.5 text-xs font-bold border-2 border-black">{res.category}</span>
                                        <span className="text-xs text-gray-500 font-bold uppercase border-2 border-gray-200 px-2">{res.type}</span>
                                    </div>
                                    <h3 className="font-bold text-lg">{res.title}</h3>
                                    <p className="text-sm text-gray-600 mt-1">{res.description}</p>
                                </div>
                                <div className="flex gap-2">
                                    {/* EDIT BUTTON */}
                                    <Link href={`/admin/resources/${res.id}`}>
                                        <Button size="icon" className="h-8 w-8 bg-white text-black border-2 border-black rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                                            <Edit className="w-4 h-4"/>
                                        </Button>
                                    </Link>
                                    {/* DELETE BUTTON */}
                                    <form action={deleteResource}>
                                        <input type="hidden" name="id" value={res.id} />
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
        </div>
    );
}