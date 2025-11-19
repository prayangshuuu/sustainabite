import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getPendingScans, deleteScan } from "@/app/actions/admin-actions";
import { ArrowLeft, Eye, Camera, Trash2 } from "lucide-react";
import { logout } from "@/lib/auth";

export default async function AdminScansPage() {
    const scans = await getPendingScans();

    return (
        <div className="min-h-screen bg-background font-sans">
            <nav className="border-b-2 border-black bg-white p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <Link href="/admin">
                        <Button variant="outline" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            <ArrowLeft className="w-4 h-4 mr-2"/> ADMIN HOME
                        </Button>
                    </Link>
                </div>
                <div className="font-head font-bold text-xl uppercase tracking-tight">Pending Scans ({scans.length})</div>
                <form action={async () => { "use server"; await logout(); }}>
                    <Button variant="destructive" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">LOGOUT</Button>
                </form>
            </nav>

            <div className="container mx-auto p-8">
                {scans.length === 0 ? (
                    <div className="text-center p-12 border-2 border-dashed border-black bg-gray-50">
                        <h2 className="text-2xl font-bold mb-2">All Caught Up!</h2>
                        <p>No pending images to process.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {scans.map((scan) => (
                            <div key={scan.id} className="border-2 border-black bg-white p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative">
                                <div className="aspect-video bg-gray-200 border-2 border-black mb-4 flex items-center justify-center overflow-hidden">
                                    <Camera className="w-8 h-8 text-gray-400"/>
                                </div>
                                <div className="mb-4">
                                    <p className="font-bold text-lg">User: {scan.user.fullName}</p>
                                    <p className="text-xs text-gray-500">Uploaded: {new Date(scan.uploadedAt).toLocaleString()}</p>
                                    <p className="text-xs text-gray-500 truncate">File: {scan.imageUrl}</p>
                                </div>

                                <div className="flex gap-2">
                                    <Link href={`/admin/scans/${scan.id}`} className="flex-1">
                                        <Button className="w-full bg-primary text-black border-2 border-black rounded-none font-bold hover:bg-primary-hover shadow-sm">
                                            <Eye className="w-4 h-4 mr-2"/> PROCESS
                                        </Button>
                                    </Link>

                                    {/* DELETE SCAN BUTTON */}
                                    <form action={deleteScan}>
                                        <input type="hidden" name="id" value={scan.id} />
                                        <Button size="icon" variant="destructive" className="border-2 border-black rounded-none font-bold shadow-sm" title="Delete Scan">
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}