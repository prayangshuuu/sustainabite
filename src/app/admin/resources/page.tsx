import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { addResource, deleteResource } from "@/app/actions/admin-actions";
import { prisma } from "@/lib/prisma";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { ArrowLeft, Trash2, Plus, Edit } from "lucide-react";

export default async function AdminResourcesPage() {
    const resources = await prisma.resource.findMany({ orderBy: { category: 'asc' } });

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader title="Content Manager" subtitle="Create and edit sustainability tips.">
                    <Link href="/admin">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-card">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back
                        </Button>
                    </Link>
                </PageHeader>

                <div className="grid lg:grid-cols-3 gap-8">

                    {/* --- ADD FORM --- */}
                    <div className="lg:col-span-1">
                        <div className="bg-card border-2 border-border p-6 shadow-lg sticky top-24 rounded-none">
                            <h2 className="text-xl font-bold border-b-2 border-border pb-4 mb-6 flex items-center gap-2 uppercase text-foreground">
                                <Plus className="w-5 h-5"/> Create New
                            </h2>
                            <form action={addResource} className="space-y-4">
                                <FormInput label="Title" name="title" required />

                                <div className="space-y-2">
                                    <label className="font-bold text-sm uppercase tracking-wide text-foreground">Category</label>
                                    <select name="category" className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary">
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
                                    <select name="type" className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary">
                                        <option value="Tip">Tip</option>
                                        <option value="Article">Article</option>
                                        <option value="Video">Video</option>
                                        <option value="Recipe">Recipe</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="font-bold text-sm uppercase tracking-wide text-foreground">Description</label>
                                    <textarea name="description" required rows={4} className="w-full p-4 border-2 border-border rounded-none bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"/>
                                </div>

                                <FormInput label="URL (Optional)" name="url" />

                                <Button className="w-full h-12 bg-foreground text-background border-2 border-border rounded-none font-bold hover:bg-primary hover:text-primary-foreground transition-colors shadow-sm">
                                    SAVE RESOURCE
                                </Button>
                            </form>
                        </div>
                    </div>

                    {/* --- LIST --- */}
                    <div className="lg:col-span-2 space-y-4">
                        {resources.map((res) => (
                            <div key={res.id} className="bg-card border-2 border-border p-5 shadow-sm hover:shadow-md transition-all flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="bg-primary text-primary-foreground px-2 py-0.5 text-xs font-bold border-2 border-border">{res.category}</span>
                                        <span className="text-xs text-muted-foreground font-bold uppercase border-2 border-muted px-2 py-0.5">{res.type}</span>
                                    </div>
                                    <h3 className="font-bold text-xl text-foreground leading-tight">{res.title}</h3>
                                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed max-w-prose">{res.description}</p>
                                </div>
                                <div className="flex gap-2 ml-4">
                                    <Link href={`/admin/resources/${res.id}`}>
                                        <Button size="icon" className="h-9 w-9 bg-background text-foreground border-2 border-border rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all">
                                            <Edit className="w-4 h-4"/>
                                        </Button>
                                    </Link>
                                    <form action={deleteResource}>
                                        <input type="hidden" name="id" value={res.id} />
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