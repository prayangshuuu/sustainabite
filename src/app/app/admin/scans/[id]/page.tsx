import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getScanById, processScan } from "@/app/actions/admin-scan-actions";
import { ArrowLeft, CheckCircle, Camera } from "lucide-react";

export default async function ProcessScanPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const scan = await getScanById(id);

    if (!scan) return <div>Scan not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans p-8 flex justify-center items-center">
            <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8">

                {/* LEFT: The Image (Simulated) */}
                <div className="flex flex-col gap-4">
                    <Link href="/admin/scans">
                        <Button variant="outline" className="w-fit border-2 border-black rounded-none font-bold bg-white shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> BACK
                        </Button>
                    </Link>
                    <div className="bg-gray-800 border-2 border-black h-96 flex items-center justify-center text-white flex-col">
                        <Camera className="w-16 h-16 mb-4"/>
                        <p className="font-mono text-sm">Simulated Image View</p>
                        <p className="font-bold mt-2">{scan.imageUrl}</p>
                    </div>
                    <div className="bg-yellow-100 border-2 border-black p-4 text-sm font-bold">
                        🤖 AI TASK: Identify food items in the image above and add them to the user's inventory.
                    </div>
                </div>

                {/* RIGHT: The Form (Admin input) */}
                <div className="border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8">
                    <h1 className="text-2xl font-head font-black uppercase mb-2">Extraction Results</h1>
                    <p className="text-gray-600 mb-6">Confirm details to add to <strong>{scan.user.fullName}'s</strong> inventory.</p>

                    <form action={processScan} className="space-y-4">
                        <input type="hidden" name="scanId" value={scan.id} />
                        <input type="hidden" name="userId" value={scan.user.id} />

                        <div>
                            <label className="font-bold text-sm">Identified Item Name</label>
                            <input name="name" required placeholder="e.g. Bananas" className="w-full border-2 border-black p-3 rounded-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary outline-none"/>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="font-bold text-sm">Quantity</label>
                                <input name="quantity" type="number" required className="w-full border-2 border-black p-3 rounded-none bg-gray-50"/>
                            </div>
                            <div>
                                <label className="font-bold text-sm">Est. Expiry (Days)</label>
                                <input name="expiry" type="number" required className="w-full border-2 border-black p-3 rounded-none bg-gray-50"/>
                            </div>
                        </div>

                        <div>
                            <label className="font-bold text-sm">Category</label>
                            <select name="category" className="w-full border-2 border-black p-3 rounded-none bg-white">
                                <option value="Dairy">Dairy</option>
                                <option value="Vegetable">Vegetable</option>
                                <option value="Fruit">Fruit</option>
                                <option value="Grain">Grain</option>
                                <option value="Protein">Protein</option>
                            </select>
                        </div>

                        <Button className="w-full h-12 bg-green-600 text-white border-2 border-black rounded-none font-bold uppercase hover:bg-green-700 transition-colors shadow-sm mt-4">
                            <CheckCircle className="mr-2 w-5 h-5"/> CONFIRM & ADD TO INVENTORY
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}