// src/app/uploads/page.tsx
"use client";

import { useState, useTransition, useRef } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { UploadCloud, Trash2, Loader, Image as ImageIcon } from 'lucide-react';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { createImageUpload, deleteImageUpload } from '@/app/actions/upload-actions';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ImageUpload, User } from '@prisma/client';
import Image from 'next/image';

interface UploadsPageProps {
    user: User;
    uploads: ImageUpload[];
}

export default function UploadsPageClient({ user, uploads: initialUploads }: UploadsPageProps) {
    const [isUploading, startUploadTransition] = useTransition();
    const [uploads, setUploads] = useState(initialUploads);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        startUploadTransition(async () => {
            const formData = new FormData();
            formData.append('file', file); // Append the actual file

            try {
                await createImageUpload(formData);
                toast.success("Upload successful!", { description: "Your image has been saved locally." });
                // Re-fetch uploads or update state optimistically
                // For now, we'll rely on revalidatePath, so a full page refresh might be needed
                // In a real app, you'd get the new upload data back from the action
            } catch (error: any) {
                toast.error("Upload failed", { description: error.message });
            } finally {
                if (fileInputRef.current) {
                    fileInputRef.current.value = ''; // Clear the input
                }
            }
        });
    };

    const handleDeleteUpload = async (uploadId: string) => {
        startUploadTransition(async () => {
            try {
                await deleteImageUpload(uploadId);
                toast.success("Upload deleted!", { description: "The image has been removed." });
                setUploads(uploads.filter(upload => upload.id !== uploadId)); // Optimistic update
            } catch (error: any) {
                toast.error("Deletion failed", { description: error.message });
            }
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={user.fullName} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="My Uploads"
                    subtitle="Manage your uploaded receipts and food labels."
                />

                <Card className="border-2 border-border shadow-xl rounded-none bg-card p-6 mb-8">
                    <h3 className="font-head font-bold text-xl mb-4">Upload New Image</h3>
                    <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-muted rounded-none text-center">
                        <UploadCloud className="w-12 h-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground mb-4">Drag & drop your image here, or click to browse.</p>
                        <Button asChild className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md">
                            <label htmlFor="file-upload">
                                Browse Files
                            </label>
                        </Button>
                        <input id="file-upload" type="file" ref={fileInputRef} className="sr-only" onChange={handleFileUpload} accept="image/jpeg,image/png" />
                    </div>
                    {isUploading && <div className="w-full bg-muted/20 border-2 border-border mt-3"><div className="bg-primary h-2 w-full animate-pulse"></div></div>}
                </Card>

                <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                    <div className="p-4 border-b-2 border-border">
                        <h3 className="font-head font-bold text-xl">Upload History</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
                        {uploads.length === 0 ? (
                            <div className="col-span-full text-center p-8 text-muted-foreground">
                                No uploads yet.
                            </div>
                        ) : (
                            uploads.map(upload => (
                                <div key={upload.id} className="border-2 border-border rounded-none bg-muted/10 p-2 flex flex-col items-center justify-center relative group">
                                    <Image src={upload.imageUrl} alt="Uploaded Image" width={200} height={200} className="w-full h-32 object-cover mb-2 border border-border" />
                                    <p className="text-xs text-muted-foreground truncate w-full text-center">{upload.imageUrl.split('/').pop()}</p>
                                    <Button variant="destructive" size="icon" onClick={() => handleDeleteUpload(upload.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity border-2 border-border rounded-none">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </main>
            <Footer />
        </div>
    );
}