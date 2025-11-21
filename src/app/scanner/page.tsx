// src/app/scanner/page.tsx
"use client";

import { useState, useTransition, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { UploadCloud, Trash2, Loader, CheckCircle, AlertTriangle } from 'lucide-react';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { useOCRProcessor, ParsedLine } from '@/components/inventory/OCRProcessor';
import { addMultipleToInventory } from '@/app/actions/ocr-actions';
import { getSystemSettings } from '@/app/actions/admin-actions';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

type EditableItem = ParsedLine & { isSelected: boolean };

export default function ScannerPage() {
    const { isProcessing, progress, processImage } = useOCRProcessor();
    const [detectedItems, setDetectedItems] = useState<EditableItem[]>([]);
    const [isSaving, startSavingTransition] = useTransition();
    const [settings, setSettings] = useState({ enableOptionalOcrItems: true });
    const router = useRouter();

    useEffect(() => {
        getSystemSettings().then(setSettings);
    }, []);

    const handleFileDrop = async (files: FileList | null) => {
        const file = files?.[0];
        if (!file) return;

        setDetectedItems([]);
        toast.info("Scanning receipt...", { description: "This may take a moment." });
        const results = await processImage(file);
        
        if (results.length > 0) {
            // Show all items for review - no auto-add
            const allItems = settings.enableOptionalOcrItems 
                ? results 
                : results.filter(item => item.isExactMatch);
            
            setDetectedItems(allItems.map(item => ({ ...item, isSelected: false })));
            
            const matchedCount = results.filter(item => item.isExactMatch).length;
            toast.success("Scan Complete!", {
                description: `${results.length} items detected. ${matchedCount} matched in database. Review and select items to add.`,
            });
        } else {
            toast.error("Scan Failed", { description: "Could not detect any known items." });
        }
    };

    const handleItemChange = (index: number, field: keyof EditableItem, value: any) => {
        const newItems = [...detectedItems];
        // Special handling for expiryDate to ensure it's a Date object
        if (field === 'expiryDate' && typeof value === 'string') {
            newItems[index][field] = new Date(value);
        } else {
            (newItems[index] as any)[field] = value;
        }
        setDetectedItems(newItems);
    };

    const handleSaveToInventory = () => {
        startSavingTransition(async () => {
            const itemsToSave = detectedItems
                .filter(item => item.isSelected)
                .map(item => ({
                    name: item.matchedName!,
                    category: item.matchedCategory!,
                    quantity: Number(item.quantity),
                    expiryDate: new Date(item.expiryDate!),
                    unit: item.unit || 'pcs',
                }));

            if (itemsToSave.length === 0) {
                toast.error("No items selected");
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
                    subtitle="Upload a receipt to automatically add items to your inventory."
                />

                {!isProcessing && detectedItems.length === 0 && (
                    <Card onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleFileDrop(e.dataTransfer.files); }} className="border-2 border-dashed border-muted p-12 flex flex-col items-center justify-center rounded-none text-center">
                        <UploadCloud className="w-16 h-16 text-muted-foreground mb-4" />
                        <h3 className="font-head text-2xl font-bold text-foreground">Drag & Drop Your Receipt</h3>
                        <p className="text-muted-foreground mt-2">or</p>
                        <Button asChild className="mt-4 border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md">
                            <label htmlFor="file-upload">Browse Files</label>
                        </Button>
                        <input id="file-upload" type="file" className="sr-only" onChange={(e) => handleFileDrop(e.target.files)} accept="image/*" />
                    </Card>
                )}

                {isProcessing && (
                    <Card className="border-2 border-border shadow-xl rounded-none bg-card p-8 max-w-2xl mx-auto text-center">
                        <h3 className="font-head text-2xl font-bold">Scanning...</h3>
                        <p className="text-muted-foreground mb-4">Analyzing your receipt, please wait.</p>
                        <div className="w-full bg-muted/20 border-2 border-border mt-3"><div className="bg-primary h-4" style={{ width: `${progress}%` }}></div></div>
                        <p className="text-sm font-bold mt-2">{progress}%</p>
                    </Card>
                )}

                {!isProcessing && detectedItems.length > 0 && (
                    <div className="space-y-6">
                        <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                            <div className="p-4 border-b-2 border-border">
                                <h3 className="font-head font-bold text-xl flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-yellow-500" /> Review Detected Items</h3>
                                <p className="text-muted-foreground text-sm">Confirm or edit the details for these items before adding them to your inventory.</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-muted/10 border-b-2 border-border">
                                        <tr>
                                            <th className="p-3 w-12 text-center"><input type="checkbox" checked={detectedItems.every(i => i.isSelected)} onChange={(e) => setDetectedItems(detectedItems.map(i => ({...i, isSelected: e.target.checked})))} /></th>
                                            <th className="p-3 font-bold uppercase text-sm text-muted-foreground text-left">Item Name</th>
                                            <th className="p-3 font-bold uppercase text-sm text-muted-foreground text-left">Category</th>
                                            <th className="p-3 font-bold uppercase text-sm text-muted-foreground text-center">Qty</th>
                                            <th className="p-3 font-bold uppercase text-sm text-muted-foreground text-center">Expiry Date</th>
                                            <th className="p-3"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {detectedItems.map((item, index) => (
                                            <tr 
                                                key={item.id} 
                                                className={`border-b-2 border-border/20 last:border-b-0 ${
                                                    item.isExactMatch 
                                                        ? 'bg-accent/20 border-l-4 border-l-primary' 
                                                        : item.isSelected 
                                                            ? 'bg-card' 
                                                            : 'bg-muted/20'
                                                }`}
                                            >
                                                <td className="p-2 text-center"><input type="checkbox" checked={item.isSelected} onChange={(e) => handleItemChange(index, 'isSelected', e.target.checked)} /></td>
                                                <td className="p-2">
                                                    <div className="flex items-center gap-2">
                                                        {item.isExactMatch && (
                                                            <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                                                        )}
                                                        <input 
                                                            value={item.matchedName || item.name} 
                                                            onChange={(e) => handleItemChange(index, 'matchedName', e.target.value)} 
                                                            className={`w-full bg-transparent p-2 border-2 rounded-none ${
                                                                item.isExactMatch 
                                                                    ? 'border-primary/30' 
                                                                    : 'border-dashed border-yellow-500'
                                                            }`} 
                                                        />
                                                    </div>
                                                </td>
                                                <td className="p-2"><input value={item.matchedCategory || ''} onChange={(e) => handleItemChange(index, 'matchedCategory', e.target.value)} className="w-full bg-transparent p-2 border-2 border-transparent focus:border-border focus:outline-none rounded-none" /></td>
                                                <td className="p-2"><input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))} className="w-20 text-center bg-transparent p-2 border-2 border-transparent focus:border-border focus:outline-none rounded-none" /></td>
                                                <td className="p-2"><input type="date" value={item.expiryDate ? format(item.expiryDate, 'yyyy-MM-dd') : ''} onChange={(e) => handleItemChange(index, 'expiryDate', e.target.value)} className="w-36 text-center bg-transparent p-2 border-2 border-transparent focus:border-border focus:outline-none rounded-none" /></td>
                                                <td className="p-2 text-right"><Button variant="outline" size="icon" onClick={() => setDetectedItems(detectedItems.filter((_, i) => i !== index))} className="border-2 border-destructive text-destructive rounded-none hover:bg-destructive hover:text-destructive-foreground"><Trash2 className="w-4 h-4" /></Button></td>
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