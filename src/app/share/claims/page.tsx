// src/app/share/claims/page.tsx
import { getMyClaims } from "@/app/actions/share-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/retroui/Button";
import Link from "next/link";
import { ClaimedItemCard } from "./ClaimedItemCard"; // **THE FIX**

export const dynamic = 'force-dynamic';

export default async function MyClaimsPage() {
    const session = await getSession();
    if (!session) redirect('/login');

    const claimedItems = await getMyClaims();
    const userName = (session.fullName && typeof session.fullName === 'string') ? session.fullName : 'User';

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={userName} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="My Claims"
                    subtitle="Items you've claimed from the community. Arrange pickup soon!"
                />

                <div className="space-y-8">
                    {claimedItems.map(item => (
                        <ClaimedItemCard key={item.id} item={item} />
                    ))}

                    {claimedItems.length === 0 && (
                         <div className="text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
                            <h3 className="font-bold text-xl text-foreground">You haven't claimed any items yet.</h3>
                            <Link href="/share/explore">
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