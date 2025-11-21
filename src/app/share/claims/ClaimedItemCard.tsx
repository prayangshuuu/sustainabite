// src/app/share/claims/ClaimedItemCard.tsx
"use client";

import { Card } from '@/components/retroui/Card';
import { Button } from '@/components/retroui/Button';
import dynamic from 'next/dynamic';
import { Key, MapPin, Navigation, CheckCircle, Clock, XCircle } from "lucide-react";
import Link from "next/link";
import { CommunityPost } from '@prisma/client';
import { confirmReception, releaseClaimByUser } from '@/app/actions/share-actions';
import { useTransition, useState, useEffect } from 'react';
import { toast } from 'sonner';

const LocationMap = dynamic(() => import('@/components/share/LocationMap').then(mod => mod.LocationMap), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-muted/20 flex items-center justify-center"><p>Loading map...</p></div>
});

const useCountdown = (expiryDate: Date) => {
    const [timeLeft, setTimeLeft] = useState("");

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const distance = expiryDate.getTime() - now.getTime();

            if (distance < 0) {
                setTimeLeft("EXPIRED");
                clearInterval(interval);
                return;
            }

            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        }, 1000);

        return () => clearInterval(interval);
    }, [expiryDate]);

    return timeLeft;
};

interface ClaimedItemCardProps {
    item: CommunityPost;
}

export function ClaimedItemCard({ item }: ClaimedItemCardProps) {
    const [isPending, startTransition] = useTransition();
    const expiryDate = new Date(new Date(item.updatedAt).getTime() + 6 * 60 * 60 * 1000);
    const timeLeft = useCountdown(expiryDate);

    const handleAction = (action: (id: string) => Promise<any>, id: string, successToast: any, errorToast: any) => {
        startTransition(async () => {
            const result = await action(id);
            if (result.success) {
                toast.success(successToast.title, { description: successToast.description });
            } else {
                toast.error(errorToast.title, { description: result.error || errorToast.description });
            }
        });
    };

    return (
        <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0 overflow-hidden">
            <div className="p-6 border-b-2 border-border">
                <h3 className="font-head font-bold text-2xl text-foreground">{item.title}</h3>
                <p className="text-muted-foreground flex items-center gap-2 mt-1 font-bold">
                    <Clock className="w-4 h-4" />
                    Claim expires in: {timeLeft}
                </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2">
                <div className="p-6 space-y-4">
                    <div>
                        <h4 className="font-bold text-sm uppercase flex items-center gap-2"><MapPin className="w-4 h-4 text-primary"/> Pickup Location</h4>
                        <p className="text-muted-foreground">{item.addressText}</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-sm uppercase flex items-center gap-2"><Key className="w-4 h-4 text-primary"/> Secret Pickup Note</h4>
                        <p className="text-muted-foreground bg-muted/20 border-2 border-dashed border-muted p-4 rounded-none">{item.pickupNote}</p>
                    </div>
                    <div className="pt-4 space-y-3">
                        <div className="grid grid-cols-2 gap-4">
                            <Link href={`https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`} target="_blank" rel="noopener noreferrer">
                                <Button className="w-full border-2 border-border rounded-none font-bold shadow-md">
                                    <Navigation className="w-4 h-4 mr-2"/> Google Maps
                                </Button>
                            </Link>
                             <Link href={`http://maps.apple.com/?daddr=${item.latitude},${item.longitude}`} target="_blank" rel="noopener noreferrer">
                                <Button variant="secondary" className="w-full border-2 border-border rounded-none font-bold shadow-md">
                                    <Navigation className="w-4 h-4 mr-2"/> Apple Maps
                                </Button>
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Button 
                                onClick={() => handleAction(releaseClaimByUser, item.id, {title: "Claim Released", description: "The item is now available for others."}, {title: "Failed to Release", description: "Could not release the claim."})}
                                disabled={isPending}
                                variant="outline"
                                className="w-full h-14 border-2 border-destructive text-destructive rounded-none font-bold shadow-lg text-lg hover:bg-destructive hover:text-destructive-foreground"
                            >
                                <XCircle className="w-5 h-5 mr-2"/>
                                Release
                            </Button>
                            <Button 
                                onClick={() => handleAction(confirmReception, item.id, {title: "Item Received!", description: "The item has been added to your inventory."}, {title: "Failed to Confirm", description: "Could not confirm reception."})}
                                disabled={isPending}
                                className="w-full h-14 border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-lg text-lg"
                            >
                                <CheckCircle className="w-5 h-5 mr-2"/>
                                Received
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="min-h-[250px] lg:min-h-0">
                    <LocationMap lat={item.latitude} lng={item.longitude} popupText={item.title} />
                </div>
            </div>
        </Card>
    );
}