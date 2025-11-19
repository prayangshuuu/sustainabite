import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getPendingScans, deleteScan } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { ArrowLeft, Eye, Camera, Trash2 } from "lucide-react";

export default async function AdminScansPage() {
    const scans = await getPendingScans();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader title="Pending Scans" subtitle={`Queue length: ${scans.length} images.`}>
                    <Link href="/admin">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-card">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back
                        </Button>
                    </Link>
                </PageHeader>

                {scans.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-24 border-2 border-dashed border-muted bg-card rounded-none text-center">
                        <div className="bg-muted/20 p-6 rounded-full mb-4">
                            <Camera className="w-12 h-12 text-muted-foreground"/>
                        </div>
                        <h2 className="text-2xl font-bold text-foreground uppercase tracking-wide">All Caught Up!</h2>
                        <p className="text-muted-foreground mt-2">No pending images to process.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {scans.map((scan) => (
                            <div key={scan.id} className="border-2 border-border bg-card p-4 shadow-lg hover:shadow-xl transition-all relative rounded-none">
                                <div className="aspect-video bg-muted border-2 border-border mb-4 flex items-center justify-center overflow-hidden relative">
                                    <Camera className="w-12 h-12 text-muted-foreground opacity-50"/>
                                    {/* Simulated image placeholder since we don't have real files */}
                                    <div className="absolute bottom-0 left-0 bg-black/70 text-white text-[10px] px-2 py-1 w-full truncate font-mono">
                                        {scan.imageUrl}
                                    </div>
                                </div>
                                <div className="mb-6">
                                    <p className="font-bold text-lg text-foreground">{scan.user.fullName}</p>
                                    <p className="text-xs text-muted-foreground font-bold uppercase mt-1">
                                        Uploaded: {new Date(scan.uploadedAt).toLocaleString()}
                                    </p>
                                </div>

                                <div className="flex gap-2">
                                    <Link href={`/admin/scans/${scan.id}`} className="flex-1">
                                        <Button className="w-full bg-primary text-primary-foreground border-2 border-border rounded-none font-bold hover:bg-primary-hover shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all">
                                            <Eye className="w-4 h-4 mr-2"/> PROCESS
                                        </Button>
                                    </Link>

                                    <form action={deleteScan}>
                                        <input type="hidden" name="id" value={scan.id} />
                                        <Button size="icon" variant="destructive" className="border-2 border-border rounded-none font-bold shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all" title="Delete Scan">
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}