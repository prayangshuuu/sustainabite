// src/app/admin/uploads/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2, Eye } from 'lucide-react';
import { deleteImageUploadByAdmin } from '@/app/actions/admin-actions';
import { format } from 'date-fns';

async function getAllImageUploads() {
    return await prisma.imageUpload.findMany({
        orderBy: { uploadedAt: 'desc' },
        include: { user: { select: { fullName: true, email: true } } },
    });
}

export default async function AdminUploadsPage() {
    const uploads = await getAllImageUploads();

    return (
        <div>
            <PageHeader
                title="Image Uploads Management"
                subtitle={`A total of ${uploads.length} image uploads found across all users.`}
            />
            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/10 border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Image</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">User</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Uploaded At</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Status</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {uploads.map((upload) => (
                                <tr key={upload.id} className="border-b-2 border-border/20 last:border-b-0 hover:bg-muted/10">
                                    <td className="p-4">
                                        <Image src={upload.imageUrl} alt="Upload" width={50} height={50} className="w-12 h-12 object-cover border border-border" />
                                    </td>
                                    <td className="p-4 text-muted-foreground">{upload.user.fullName} ({upload.user.email})</td>
                                    <td className="p-4 text-muted-foreground">{format(upload.uploadedAt, 'PPP p')}</td>
                                    <td className="p-4 text-muted-foreground">{upload.status}</td>
                                    <td className="p-4 flex justify-end gap-2">
                                        <Link href={upload.imageUrl} target="_blank" rel="noopener noreferrer">
                                            <Button variant="outline" size="sm" className="border-2 border-border rounded-none">
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                        <form action={deleteImageUploadByAdmin.bind(null, upload.id)}>
                                            <Button variant="outline" size="sm" type="submit" className="border-2 border-destructive text-destructive rounded-none hover:bg-destructive hover:text-destructive-foreground">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </form>
                                    </td>
                                </tr>
                            ))}
                            {uploads.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center border-t-2 border-border/20">
                                        <p className="font-bold text-muted-foreground">No image uploads found.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}