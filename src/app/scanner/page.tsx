// src/app/scanner/page.tsx
"use client";

import { useState, useTransition } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { UploadCloud, Trash2, Loader, CheckCircle } from 'lucide-react';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { useOCRProcessor, OCRResult } from '@/components/inventory/OCRProcessor';
import { addMultipleToInventory } from '@/app/actions/ocr-actions';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function ScannerPage() {
    const { isProcessing, progress, processImage } = useOCRProcessor();
    const [detectedItems, setDetectedItems] = useState<OCRResult[]>([]);
    const [isSaving, startSavingTransition] = useTransition();
    const router = useRouter();

    const handleFileDrop = async (files: FileList | null) => {
        const file = files?.[0];
        if (!file) return;

        setDetectedItems([]);
        toast.info("Scanning receipt...", { description: "This may take a moment." });
        const results = await processImage(file);
        if (results.length > 0) {
            setDetectedItems(results.map(item => ({ ...item, isSelected: true }))); // Select all by default
            toast.success("Scan Complete!", { description: `${results.length} potential items detected.` });
        } else {
            toast.error("Scan Failed", { description: "Could not detect any known items." });
        }
    };

    const handleItemChange = (index: number, field: keyof OCRResult, value: string | number | boolean) => {
        const newItems = [...detectedItems];
        (newItems[index] as any)[field] = value;
        setDetectedItems(newItems);
    };

    const handleRemoveItem = (index: number) => {
        setDetectedItems(detectedItems.filter((_, i) => i !== index));
    };

    const handleSaveToInventory = () => {
        startSavingTransition(async () => {
            const itemsToSave = detectedItems
                .filter(item => (item as any).isSelected)
                .map(item => ({
                    name: item.name,
                    category: item.category,
                    quantity: Number(item.quantity),
                    expiry: Number(item.expiry),
                    unit: 'pcs', // Default unit
                }));

            if (itemsToSave.length === 0) {
                toast.error("No items selected", { description: "Please select items to add to your inventory." });
                return;
            }

            await addMultipleToInventory(itemsToSave);
            toast.success("Inventory Updated!", { description: `${itemsToSave.length} items have been added.` });
            router.push('/inventory');
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={"User"} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="Receipt Scanner"
                    subtitle="Upload a receipt to automatically add multiple items to your inventory."
                />

                {!isProcessing && detectedItems.length === 0 && (
                    <Card 
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); handleFileDrop(e.dataTransfer.files); }}
                        className="border-2 border-dashed border-muted p-12 flex flex-col items-center justify-center rounded-none text-center"
                    >
                        <UploadCloud className="w-16 h-16 text-muted-foreground mb-4" />
                        <h3 className="font-head text-2xl font-bold text-foreground">Drag & Drop Your Receipt</h3>
                        <p className="text-muted-foreground mt-2">or</p>
                        <Button asChild className="mt-4 border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            <label htmlFor="file-upload">Browse Files</label>
                        </Button>
                        <input id="file-upload" type="file" className="sr-only" onChange={(e) => handleFileDrop(e.target.files)} accept="image/*" />
                    </Card>
                )}

                {isProcessing && (
                    <Card className="border-2 border-border shadow-xl rounded-none bg-card p-8 max-w-2xl mx-auto text-center">
                        <h3 className="font-head text-2xl font-bold">Scanning...</h3>
                        <p className="text-muted-foreground mb-4">Analyzing your receipt, please wait.</p>
                        <div className="w-full bg-muted/20 border-2 border-border mt-3"><div className="bg-primary h-4 transition-all duration-300" style={{ width: `${progress}%` }}></div></div>
                        <p className="text-sm font-bold mt-2">{progress}%</p>
                    </Card>
                )}

                {!isProcessing && detectedItems.length > 0 && (
                    <div className="space-y-6">
                        <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                            <div className="p-4 border-b-2 border-border">
                                <h3 className="font-head font-bold text-xl">Review Detected Items</h3>
                                <p className="text-muted-foreground text-sm">Edit items and select which ones to add to your inventory.</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-muted/10 border-b-2 border-border">
                                        <tr>
                                            <th className="p-3 w-12 text-center"><input type="checkbox" checked={detectedItems.every(i => (i as any).isSelected)} onChange={(e) => setDetectedItems(detectedItems.map(i => ({...i, isSelected: e.target.checked})))} /></th>
                                            <th className="p-3 font-bold uppercase text-sm text-muted-foreground text-left">Item Name</th>
                                            <th className="p-3 font-bold uppercase text-sm text-muted-foreground text-left">Category</th>
                                            <th className="p-3 font-bold uppercase text-sm text-muted-foreground text-center">Qty</th>
                                            <th className="p-3 font-bold uppercase text-sm text-muted-foreground text-center">Expiry (Days)</th>
                                            <th className="p-3"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {detectedItems.map((item, index) => (
                                            <tr key={index} className={`border-b-2 border-border/20 last:border-b-0 ${(item as any).isSelected ? 'bg-card' : 'bg-muted/20'}`}>
                                                <td className="p-2 text-center"><input type="checkbox" checked={(item as any).isSelected} onChange={(e) => handleItemChange(index, 'isSelected', e.target.checked)} /></td>
                                                <td className="p-2"><input value={item.name} onChange={(e) => handleItemChange(index, 'name', e.target.value)} className={`w-full bg-transparent p-2 border-2 rounded-none ${item.isMatch ? 'border-transparent' : 'border-dashed border-yellow-500'}`} /></td>
                                                <td className="p-2"><input value={item.category} onChange={(e) => handleItemChange(index, 'category', e.target.value)} className="w-full bg-transparent p-2 border-2 border-transparent focus:border-border focus:outline-none rounded-none" /></td>
                                                <td className="p-2"><input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))} className="w-20 text-center bg-transparent p-2 border-2 border-transparent focus:border-border focus:outline-none rounded-none" /></td>
                                                <td className="p-2"><input type="number" value={item.expiry} onChange={(e) => handleItemChange(index, 'expiry', Number(e.target.value))} className="w-20 text-center bg-transparent p-2 border-2 border-transparent focus:border-border focus:outline-none rounded-none" /></td>
                                                <td className="p-2 text-right"><Button variant="destructive" size="icon" onClick={() => handleRemoveItem(index)} className="border-2 border-border rounded-none"><Trash2 className="w-4 h-4" /></Button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                        <div className="flex justify-end gap-4">
                            <Button variant="outline" onClick={() => setDetectedItems([])} className="border-2 border-border rounded-none font-bold shadow-md">Clear & Scan New</Button>
                            <Button onClick={handleSaveToInventory} disabled={isSaving} className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-lg">
                                {isSaving ? <Loader className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5 mr-2" /> Add Selected to Inventory</>}
                            </Button>
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}