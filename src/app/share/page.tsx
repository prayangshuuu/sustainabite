// src/app/share/page.tsx
"use client"; // This page requires client-side state for the modal

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import Link from 'next/link';
import { Share2 } from 'lucide-react';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { InventoryItem, User } from '@prisma/client';
import { DonateModal } from '@/components/share/DonateModal';

// This is a simplified version of the inventory page, focused only on sharing.
// In a real app, you might fetch this data via a dedicated server action.
// For now, we assume this page is part of a larger client-side context or fetches its own data.

export default function CreateSharePage() {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

    // NOTE: This is a placeholder for fetching user and inventory data.
    // In a real application, this would be handled by a server component wrapper
    // similar to the main inventory page.
    useEffect(() => {
        // Mock fetching data
        // async function fetchData() {
        //     const data = await getMyInventoryForSharing(); // A new server action
        //     setUser(data.user);
        //     setInventory(data.inventory);
        // }
        // fetchData();
    }, []);


    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={user?.fullName || 'User'} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                {selectedItem && <DonateModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
                
                <PageHeader
                    title="Create a Donation"
                    subtitle="Select an item from your inventory to share with the community."
                />

                <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-muted/10 border-b-2 border-border">
                                <tr>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Item</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Quantity Available</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inventory.map((item) => (
                                    <tr key={item.id} className="border-b-2 border-border/20 last:border-b-0 hover:bg-muted/10">
                                        <td className="p-4 font-medium text-foreground">{item.name}</td>
                                        <td className="p-4 text-muted-foreground">{item.quantity} {item.unit}</td>
                                        <td className="p-4 flex justify-end">
                                            <Button onClick={() => setSelectedItem(item)} size="sm" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-sm">
                                                <Share2 className="w-4 h-4 mr-2" />
                                                Share
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                                {inventory.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="p-12 text-center border-t-2 border-border/20">
                                            <p className="font-bold text-muted-foreground">Your inventory is empty.</p>
                                            <Link href="/inventory/add">
                                                <Button variant="link" className="mt-2">Add items to get started</Button>
                                            </Link>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </main>
            <Footer />
        </div>
    );
}