import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getScanById, processScan } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { ArrowLeft, CheckCircle, Camera } from "lucide-react";

export default async function ProcessScanPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const scan = await getScanById(id);

    if (!scan) return <div>Scan not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1 flex justify-center items-center">
                <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8">

                    {/* LEFT: The Image Preview */}
                    <div className="flex flex-col gap-6">
                        <Link href="/admin/scans">
                            <Button variant="outline" className="w-fit border-2 border-border rounded-none font-bold bg-card shadow-sm">
                                <ArrowLeft className="mr-2 w-4 h-4"/> Back to Queue
                            </Button>
                        </Link>
                        <div className="bg-foreground border-2 border-border h-96 flex items-center justify-center text-background flex-col shadow-xl p-8 text-center relative overflow-hidden">
                            <Camera className="w-20 h-20 mb-6"/>
                            <p className="font-mono text-sm opacity-70 uppercase tracking-widest">Simulated Image View</p>
                            <p className="font-bold mt-2 break-all px-4">{scan.imageUrl}</p>

                            <div className="absolute bottom-0 w-full bg-primary text-primary-foreground py-2 font-bold text-xs uppercase tracking-widest">
                                User: {scan.user.fullName}
                            </div>
                        </div>
                        <div className="bg-yellow-50 border-2 border-border p-6 text-sm font-medium shadow-md text-yellow-900">
                            <h4 className="font-bold uppercase mb-2 flex items-center gap-2">
                                🤖 Admin Task
                            </h4>
                            Identify food items in the image above and manually add them to the user's inventory. This simulates the AI process.
                        </div>
                    </div>

                    {/* RIGHT: The Processor Form */}
                    <div className="border-2 border-border bg-card shadow-xl p-8 rounded-none flex flex-col justify-center">
                        <h1 className="text-2xl font-head font-black uppercase mb-2 text-foreground border-b-2 border-border pb-4">
                            Extraction Results
                        </h1>
                        <p className="text-muted-foreground mb-6 mt-4">
                            Confirm details below to sync with <strong>{scan.user.fullName}'s</strong> account.
                        </p>

                        <form action={processScan} className="space-y-5">
                            <input type="hidden" name="scanId" value={scan.id} />
                            <input type="hidden" name="userId" value={scan.user.id} />

                            <FormInput label="Identified Item Name" name="name" required placeholder="e.g. Bananas" />

                            <div className="grid grid-cols-2 gap-4">
                                <FormInput label="Quantity" name="quantity" type="number" required />
                                <FormInput label="Est. Expiry (Days)" name="expiry" type="number" required />
                            </div>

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

                            <Button className="w-full h-14 bg-primary text-primary-foreground border-2 border-border rounded-none font-black uppercase hover:bg-primary/90 transition-all shadow-md mt-6 text-lg tracking-wide">
                                <CheckCircle className="mr-2 w-5 h-5"/> Sync to Inventory
                            </Button>
                        </form>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}