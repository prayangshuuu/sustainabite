// src/app/share/claims/page.tsx
import { getMyClaims } from "@/app/actions/share-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card } from "@/components/retroui/Card";
import { Button } from "@/components/retroui/Button";
import dynamic from 'next/dynamic';
import { Key, Map, Navigation } from "lucide-react";
import Link from "next/link";

// Dynamically import the map component with ssr: false
const LocationMap = dynamic(() => import('@/components/share/LocationMap').then(mod => mod.LocationMap), {
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-muted/20 flex items-center justify-center"><p>Loading map...</p></div>
});

export default async function MyClaimsPage() {
    const session = await getSession();
    if (!session) redirect('/login');

    const claimedItems = await getMyClaims();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={session.fullName || 'User'} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="My Claims"
                    subtitle="Items you've claimed from the community. Arrange pickup soon!"
                />

                <div className="space-y-8">
                    {claimedItems.map(item => (
                        <Card key={item.id} className="border-2 border-border shadow-xl rounded-none bg-card p-0 overflow-hidden">
                            <div className="p-6 border-b-2 border-border">
                                <h3 className="font-head font-bold text-2xl text-foreground">{item.title}</h3>
                                <p className="text-muted-foreground">Claimed on {new Date(item.updatedAt).toLocaleDateString()}</p>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2">
                                <div className="p-6 space-y-4">
                                    <div>
                                        <h4 className="font-bold text-sm uppercase flex items-center gap-2"><Map className="w-4 h-4 text-primary"/> Pickup Location</h4>
                                        <p className="text-muted-foreground">{item.addressText}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm uppercase flex items-center gap-2"><Key className="w-4 h-4 text-primary"/> Secret Pickup Note</h4>
                                        <p className="text-muted-foreground bg-muted/20 border-2 border-dashed border-muted p-4 rounded-none">{item.pickupNote}</p>
                                    </div>
                                    <div className="pt-4 space-y-3">
                                        <Link href={`https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`} target="_blank" rel="noopener noreferrer">
                                            <Button className="w-full border-2 border-border rounded-none font-bold shadow-md">
                                                <Navigation className="w-4 h-4 mr-2"/> Open in Google Maps
                                            </Button>
                                        </Link>
                                         <Link href={`http://maps.apple.com/?daddr=${item.latitude},${item.longitude}`} target="_blank" rel="noopener noreferrer">
                                            <Button variant="secondary" className="w-full border-2 border-border rounded-none font-bold shadow-md">
                                                <Navigation className="w-4 h-4 mr-2"/> Open in Apple Maps
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                                <div className="min-h-[200px] lg:min-h-0">
                                    <LocationMap lat={item.latitude} lng={item.longitude} popupText={item.title} />
                                </div>
                            </div>
                        </Card>
                    ))}

                    {claimedItems.length === 0 && (
                         <div className="text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
                            <h3 className="font-bold text-xl text-foreground">You haven't claimed any items yet.</h3>
                            <Link href="/share">
                                <Button className="mt-6 border-2 border-border rounded-none font-bold shadow-md">Browse Shared Items</Button>
                            </Link>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}