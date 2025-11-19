import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getResourceById, updateResource } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { ArrowLeft, Save, BookOpen } from "lucide-react";

export default async function EditResourcePage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const resource = await getResourceById(id);

    if (!resource) return <div>Resource not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1 flex justify-center items-center">
                <div className="w-full max-w-2xl">
                    <div className="mb-6 flex justify-between items-center">
                        <Link href="/admin/resources">
                            <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-card shadow-sm">
                                <ArrowLeft className="mr-2 w-4 h-4"/> Cancel
                            </Button>
                        </Link>
                        <h1 className="text-2xl font-head font-black uppercase text-foreground">Edit Content</h1>
                    </div>

                    <div className="border-2 border-border bg-card shadow-xl p-8 rounded-none">
                        <div className="flex items-center gap-4 mb-8 border-b-2 border-border pb-6">
                            <div className="w-12 h-12 bg-primary border-2 border-border flex items-center justify-center text-primary-foreground">
                                <BookOpen className="w-6 h-6"/>
                            </div>
                            <h2 className="text-xl font-bold text-foreground">Editing: {resource.title}</h2>
                        </div>

                        <form action={updateResource} className="space-y-6">
                            <input type="hidden" name="id" value={resource.id} />

                            <FormInput label="Title" name="title" defaultValue={resource.title} required />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="font-bold text-sm uppercase tracking-wide text-foreground">Category</label>
                                    <select name="category" defaultValue={resource.category} className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary">
                                        <option value="Vegetable">Vegetable</option>
                                        <option value="Fruit">Fruit</option>
                                        <option value="Dairy">Dairy</option>
                                        <option value="Grain">Grain</option>
                                        <option value="Protein">Protein</option>
                                        <option value="Waste Reduction">Waste Reduction</option>
                                        <option value="Budget">Budget</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="font-bold text-sm uppercase tracking-wide text-foreground">Type</label>
                                    <select name="type" defaultValue={resource.type} className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary">
                                        <option value="Tip">Tip</option>
                                        <option value="Article">Article</option>
                                        <option value="Video">Video</option>
                                        <option value="Recipe">Recipe</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="font-bold text-sm uppercase tracking-wide text-foreground">Description</label>
                                <textarea name="description" defaultValue={resource.description} required rows={5} className="w-full p-4 border-2 border-border rounded-none bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"/>
                            </div>

                            <FormInput label="URL" name="url" defaultValue={resource.url || ""} />

                            <Button className="w-full h-12 bg-foreground text-background border-2 border-border rounded-none font-bold uppercase hover:bg-primary hover:text-primary-foreground transition-colors shadow-md mt-4">
                                <Save className="mr-2 w-4 h-4"/> Update Resource
                            </Button>
                        </form>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}