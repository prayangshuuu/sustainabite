// src/app/scanner/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { UploadCloud } from 'lucide-react';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { getUserData } from '@/app/actions/dashboard-actions';
import { redirect } from 'next/navigation';

export default async function ScannerPage() {
    const data = await getUserData();
    if (!data?.user) {
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={data.user.fullName} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="Receipt Scanner"
                    subtitle="Upload an image of your receipt to automatically add items to your inventory."
                />

                <Card className="border-2 border-border shadow-xl rounded-none bg-card p-8 max-w-2xl mx-auto text-center">
                    <div className="border-2 border-dashed border-muted p-12 flex flex-col items-center justify-center rounded-none">
                        <UploadCloud className="w-16 h-16 text-muted-foreground mb-4" />
                        <h3 className="font-head text-2xl font-bold text-foreground">Drag & Drop Your Receipt</h3>
                        <p className="text-muted-foreground mt-2">or</p>
                        <Button asChild className="mt-4 border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            <label htmlFor="file-upload">
                                Browse Files
                            </label>
                        </Button>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                    </div>
                    <p className="text-xs text-muted-foreground mt-4">Supported formats: JPG, PNG. Max file size: 5MB.</p>
                </Card>

                <div className="mt-12 text-center">
                    <h3 className="font-head text-xl font-bold">How it works</h3>
                    <p className="text-muted-foreground max-w-xl mx-auto mt-2">
                        Our AI-powered scanner will read the items and prices from your receipt. You'll be asked to confirm the items before they are added to your inventory.
                    </p>
                </div>
            </main>
            <Footer />
        </div>
    );
}