import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { logout } from "@/lib/auth";
import { uploadFile, getUploads } from "@/app/actions/upload-actions";
import { ArrowLeft, Upload as UploadIcon, FileImage, Clock, CheckCircle } from "lucide-react";

export default async function UploadPage() {
    const uploads = await getUploads();

    return (
        <div className="min-h-screen bg-background font-sans">
            {/* --- NAVBAR --- */}
            <nav className="border-b-2 border-black bg-white p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary border-2 border-black"></div>
                    <span className="font-head font-bold text-xl tracking-tight">SCANNER</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link href="/dashboard">
                        <Button variant="outline" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            <ArrowLeft className="w-4 h-4 mr-2"/> DASHBOARD
                        </Button>
                    </Link>
                    <form action={async () => { "use server"; await logout(); }}>
                        <Button variant="destructive" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            LOGOUT
                        </Button>
                    </form>
                </div>
            </nav>

            <div className="container mx-auto p-4 md:p-8 max-w-4xl">

                {/* --- UPLOAD ZONE --- */}
                <div className="mb-12">
                    <div className="text-center mb-6">
                        <h1 className="font-head font-black text-4xl uppercase mb-2">Upload Receipts & Food</h1>
                        <p className="text-muted-foreground text-lg">
                            Take a photo of your grocery receipt or fridge. We'll process it later (Part 2).
                        </p>
                    </div>

                    <Card className="border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white overflow-hidden">
                        <div className="p-8 md:p-12 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 m-4">
                            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center border-2 border-black mb-4">
                                <UploadIcon className="w-8 h-8"/>
                            </div>
                            <h3 className="font-bold text-xl mb-2">Select a file to upload</h3>
                            <p className="text-sm text-gray-500 mb-6 text-center">Support for JPG, PNG (Max 5MB)</p>

                            <form action={uploadFile} className="flex flex-col items-center gap-4 w-full max-w-xs">
                                {/* Custom File Input Styling */}
                                <input
                                    type="file"
                                    name="file"
                                    accept="image/*"
                                    required
                                    className="block w-full text-sm text-gray-500
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-none file:border-2 file:border-black
                            file:text-sm file:font-bold
                            file:bg-white file:text-black
                            hover:file:bg-gray-100
                            cursor-pointer"
                                />
                                <Button className="w-full h-12 bg-black text-white border-2 border-black font-bold rounded-none uppercase shadow-sm hover:bg-gray-800">
                                    Upload Now
                                </Button>
                            </form>
                        </div>
                    </Card>
                </div>

                {/* --- UPLOAD HISTORY --- */}
                <div>
                    <h2 className="font-head font-black text-2xl uppercase mb-4 border-b-2 border-black pb-2">Scan History</h2>
                    <div className="grid gap-4">
                        {uploads.map((item) => (
                            <Card key={item.id} className="p-4 border-2 border-black rounded-none flex items-center justify-between bg-white shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-gray-100 border-2 border-black flex items-center justify-center">
                                        <FileImage className="w-6 h-6 text-gray-600"/>
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm truncate max-w-[200px]">{item.imageUrl.split('/').pop()}</p>
                                        <p className="text-xs text-gray-500">
                                            {new Date(item.uploadedAt).toLocaleDateString()} at {new Date(item.uploadedAt).toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    {item.status === 'pending' ? (
                                        <Badge className="bg-yellow-100 text-yellow-800 border-2 border-yellow-800 rounded-none font-bold flex items-center gap-1">
                                            <Clock className="w-3 h-3"/> PENDING
                                        </Badge>
                                    ) : (
                                        <Badge className="bg-green-100 text-green-800 border-2 border-green-800 rounded-none font-bold flex items-center gap-1">
                                            <CheckCircle className="w-3 h-3"/> PROCESSED
                                        </Badge>
                                    )}
                                </div>
                            </Card>
                        ))}

                        {uploads.length === 0 && (
                            <div className="text-center p-8 text-gray-500 font-bold border-2 border-dashed border-gray-300">
                                No scans yet. Upload your first receipt above!
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}