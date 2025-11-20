// src/app/share/SharePageClient.tsx
"use client";

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/retroui/Card';
import { Button } from '@/components/retroui/Button';
import { CommunityPost } from '@prisma/client';
import { claimItem } from '@/app/actions/share-actions';
import { MapPin, Calendar, Hash, Loader } from 'lucide-react';
import { toast } from 'sonner'; // This import is correct, as RetroUI's Toaster styles it globally.

type PostWithDonor = CommunityPost & { donor: { fullName: string } };

const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

interface SharePageClientProps {
    initialPosts: PostWithDonor[];
}

export default function SharePageClient({ initialPosts }: SharePageClientProps) {
    const [posts, setPosts] = useState(initialPosts);
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (position) => setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
            () => console.warn("Could not get user location.")
        );
    }, []);

    useEffect(() => {
        if (userLocation) {
            const sortedPosts = [...initialPosts]
                .map(post => ({
                    ...post,
                    distance: getDistance(userLocation.lat, userLocation.lng, post.latitude, post.longitude),
                }))
                .sort((a, b) => a.distance - b.distance);
            setPosts(sortedPosts);
        }
    }, [userLocation, initialPosts]);

    const handleClaim = (postId: string) => {
        startTransition(async () => {
            const result = await claimItem(postId);
            if (!result.success) {
                // The global Toaster in layout.tsx will style this automatically
                toast.error("Claim Failed", {
                    description: result.error || "An unknown error occurred.",
                });
            } else {
                toast.success("Item Claimed!", {
                    description: "You can now view the pickup details in 'My Claims'.",
                });
                router.push('/share/claims');
            }
        });
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map(post => (
                <Card key={post.id} className="border-2 border-border shadow-lg rounded-none bg-card flex flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl">
                    <div className="p-6 flex-1 flex flex-col">
                        <div className="mb-4">
                            <h3 className="font-head font-bold text-2xl leading-tight text-foreground">{post.title}</h3>
                            <p className="text-sm text-muted-foreground">Donated by {post.donor.fullName}</p>
                        </div>
                        
                        <div className="flex-1 space-y-3 text-sm mb-6">
                            <p className="flex items-center gap-2"><Hash className="w-4 h-4 text-primary"/> <strong>{post.quantity} {post.unit}</strong></p>
                            <p className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary"/> Expires around: {new Date(post.expiryDate).toLocaleDateString()}</p>
                            {(post as any).distance !== undefined && (
                                <p className="flex items-center gap-2 font-bold"><MapPin className="w-4 h-4 text-primary"/> {(post as any).distance.toFixed(1)} km away</p>
                            )}
                        </div>

                        <Button 
                            onClick={() => handleClaim(post.id)}
                            disabled={isPending}
                            className="w-full border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all"
                        >
                            {isPending ? <Loader className="w-5 h-5 animate-spin" /> : 'Claim Item'}
                        </Button>
                    </div>
                </Card>
            ))}
            {posts.length === 0 && (
                <div className="col-span-full text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
                    <h3 className="font-bold text-xl text-foreground">No items are currently being shared.</h3>
                    <p className="text-muted-foreground mt-2">Check back later or be the first to share from your inventory!</p>
                </div>
            )}
        </div>
    );
}