// src/components/share/DonateModal.tsx
"use client";

import { useState } from 'react';
import { Button } from '@/components/retroui/Button';
import { FormInput } from '@/components/ui/FormInput';
import { InventoryItem } from '@prisma/client';
import { donateItem } from '@/app/actions/share-actions';
import { MapPin, Loader } from 'lucide-react';

interface DonateModalProps {
    item: InventoryItem;
    onClose: () => void;
}

export function DonateModal({ item, onClose }: DonateModalProps) {
    const [isLocating, setIsLocating] = useState(false);
    const [address, setAddress] = useState('');
    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [quantity, setQuantity] = useState(item.quantity);

    const handleUseCurrentLocation = () => {
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                setCoords({ lat: latitude, lng: longitude });

                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                    const data = await response.json();
                    setAddress(data.display_name || 'Could not find address');
                } catch (error) {
                    console.error("Failed to fetch address:", error);
                    setAddress('Error finding address');
                } finally {
                    setIsLocating(false);
                }
            },
            (error) => {
                console.error("Geolocation error:", error);
                alert("Could not get your location. Please enable location services.");
                setIsLocating(false);
            }
        );
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-card border-2 border-border shadow-xl rounded-none w-full max-w-lg p-0">
                <div className="p-6 border-b-2 border-border">
                    <h2 className="font-head text-2xl font-bold">Share: {item.name}</h2>
                    <p className="text-muted-foreground">Confirm donation details. You have {item.quantity} {item.unit} available.</p>
                </div>
                <form action={donateItem}>
                    <input type="hidden" name="inventoryItemId" value={item.id} />
                    <input type="hidden" name="latitude" value={coords?.lat || ''} />
                    <input type="hidden" name="longitude" value={coords?.lng || ''} />

                    <div className="p-6 space-y-6">
                        <FormInput
                            label={`Quantity to Donate (Max: ${item.quantity} ${item.unit})`}
                            name="quantity"
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(Math.min(item.quantity, Number(e.target.value)))}
                            max={item.quantity}
                            min="1"
                            required
                        />
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground block">Pickup Location</label>
                            <div className="flex gap-2">
                                <input
                                    name="addressText"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="Enter address or use current location"
                                    required
                                    className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleUseCurrentLocation}
                                    disabled={isLocating}
                                    className="border-2 border-border rounded-none"
                                >
                                    {isLocating ? <Loader className="w-5 h-5 animate-spin" /> : <MapPin className="w-5 h-5" />}
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground block">Secret Pickup Note</label>
                            <textarea
                                name="pickupNote"
                                rows={3}
                                required
                                className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                                placeholder="e.g., 'Leave on the porch in the blue cooler' or 'Text me when you arrive'"
                            />
                        </div>
                    </div>
                    <div className="p-6 flex justify-end gap-4 border-t-2 border-border/20 bg-muted/10">
                        <Button type="button" variant="secondary" onClick={onClose} className="border-2 border-border rounded-none font-bold shadow-sm">
                            Cancel
                        </Button>
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                            Confirm & Share
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}