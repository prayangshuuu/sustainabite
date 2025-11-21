import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { uploadFile, getUploads } from "@/app/actions/upload-actions";
import { getUserData } from "@/app/actions/dashboard-actions"; // Reusing for navbar name
import { UserNavbar } from "@/components/layout/UserNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Upload as UploadIcon, FileImage, Clock, CheckCircle, AlertCircle } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function UploadPage() {
    const [uploads, userData] = await Promise.all([
        getUploads(),
        getUserData()
    ]);

    if (!userData?.user) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={userData.user.fullName} />

            <main className="container mx-auto p-4 md:p-8 max-w-4xl flex-1">
                <PageHeader title="Smart Scanner" subtitle="Upload receipts to auto-sync your inventory (Part 2 Feature)." />

                {/* --- UPLOAD ZONE --- */}
                <div className="mb-12">
                    <Card className="border-2 border-border shadow-lg rounded-none bg-card overflow-hidden">
                        <div className="p-8 md:p-12 flex flex-col items-center justify-center border-2 border-dashed border-muted bg-muted/10 m-4">
                            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center border-2 border-border mb-6 shadow-md">
                                <UploadIcon className="w-10 h-10 text-primary-foreground"/>
                            </div>
                            <h3 className="font-head font-black text-2xl mb-2 text-foreground uppercase">Drop File Here</h3>
                            <p className="text-sm text-muted-foreground mb-8 text-center font-medium">Supports JPG, PNG (Max 5MB)</p>

                            <form action={uploadFile} className="flex flex-col items-center gap-4 w-full max-w-xs">
                                <input
                                    type="file"
                                    name="file"
                                    accept="image/*"
                                    required
                                    className="block w-full text-sm text-muted-foreground
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-none file:border-2 file:border-border
                            file:text-sm file:font-bold file:uppercase
                            file:bg-foreground file:text-background
                            hover:file:bg-primary hover:file:text-primary-foreground
                            cursor-pointer transition-all"
                                />
                                <Button className="w-full h-12 bg-foreground text-background border-2 border-border font-black rounded-none uppercase shadow-md hover:bg-primary hover:text-primary-foreground transition-all tracking-wider">
                                    Upload Now
                                </Button>
                            </form>
                        </div>
                        <div className="bg-accent p-4 border-t-2 border-border flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wide text-accent-foreground">
                            <AlertCircle className="w-4 h-4"/>
                            AI Processing is currently in Beta
                        </div>
                    </Card>
                </div>

                {/* --- UPLOAD HISTORY --- */}
                <div>
                    <h2 className="font-head font-black text-2xl uppercase mb-6 border-b-2 border-border pb-2 text-foreground">Scan History</h2>
                    <div className="grid gap-4">
                        {uploads.map((item) => (
                            <div key={item.id} className="p-4 border-2 border-border rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between bg-card shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-center gap-4 mb-3 sm:mb-0">
                                    <div className="w-12 h-12 bg-muted/20 border-2 border-border flex items-center justify-center text-foreground">
                                        <FileImage className="w-6 h-6"/>
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm truncate max-w-[200px] text-foreground">{item.imageUrl.split('/').pop()}</p>
                                        <p className="text-xs text-muted-foreground font-mono mt-1">
                                            {new Date(item.uploadedAt).toLocaleDateString()} • {new Date(item.uploadedAt).toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    {item.status === 'pending' ? (
                                        <Badge className="bg-yellow-100 text-yellow-800 border-2 border-yellow-800 rounded-none font-bold flex items-center gap-1 px-3 py-1 uppercase text-xs">
                                            <Clock className="w-3 h-3"/> Pending Review
                                        </Badge>
                                    ) : (
                                        <Badge className="bg-green-100 text-green-800 border-2 border-green-800 rounded-none font-bold flex items-center gap-1 px-3 py-1 uppercase text-xs">
                                            <CheckCircle className="w-3 h-3"/> Processed
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        ))}

                        {uploads.length === 0 && (
                            <div className="text-center p-12 text-muted-foreground font-bold border-2 border-dashed border-muted uppercase tracking-wide">
                                No scans yet. Upload your first receipt above!
                            </div>
                        )}
                    </div>
                </div>

            </main>
            <Footer />
        </div>
    );
}