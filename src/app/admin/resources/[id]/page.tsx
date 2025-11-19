import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getResourceById, updateResource } from "@/app/actions/admin-actions";
import { ArrowLeft, Save, BookOpen } from "lucide-react";

export default async function EditResourcePage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const resource = await getResourceById(id);

    if (!resource) return <div>Resource not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans p-8 flex justify-center items-center">
            <div className="w-full max-w-xl">

                <div className="mb-6 flex justify-between items-center">
                    <Link href="/admin/resources">
                        <Button variant="outline" className="border-2 border-black rounded-none font-bold bg-white shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> CANCEL
                        </Button>
                    </Link>
                    <h1 className="text-2xl font-head font-black uppercase">Edit Content</h1>
                </div>

                <div className="border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8">
                    <div className="flex items-center gap-4 mb-6 border-b-2 border-black pb-4">
                        <div className="w-12 h-12 bg-primary border-2 border-black flex items-center justify-center">
                            <BookOpen className="w-6 h-6"/>
                        </div>
                        <h2 className="text-xl font-bold">Editing: {resource.title}</h2>
                    </div>

                    <form action={updateResource} className="space-y-4">
                        <input type="hidden" name="id" value={resource.id} />

                        <div>
                            <label className="font-bold text-sm">Title</label>
                            <input name="title" defaultValue={resource.title} required className="w-full border-2 border-black p-3 rounded-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary outline-none"/>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="font-bold text-sm">Category</label>
                                <select name="category" defaultValue={resource.category} className="w-full border-2 border-black p-3 rounded-none bg-white">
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
                                <label className="font-bold text-sm">Type</label>
                                <select name="type" defaultValue={resource.type} className="w-full border-2 border-black p-3 rounded-none bg-white">
                                    <option value="Tip">Tip</option>
                                    <option value="Article">Article</option>
                                    <option value="Video">Video</option>
                                    <option value="Recipe">Recipe</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="font-bold text-sm">Description</label>
                            <textarea name="description" defaultValue={resource.description} required rows={5} className="w-full border-2 border-black p-3 rounded-none bg-gray-50 focus:bg-white outline-none"/>
                        </div>
                        <div>
                            <label className="font-bold text-sm">URL</label>
                            <input name="url" defaultValue={resource.url || ""} className="w-full border-2 border-black p-3 rounded-none bg-gray-50"/>
                        </div>

                        <Button className="w-full h-12 bg-black text-white border-2 border-black rounded-none font-bold uppercase hover:bg-primary hover:text-black transition-colors">
                            <Save className="mr-2 w-4 h-4"/> Update Resource
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}