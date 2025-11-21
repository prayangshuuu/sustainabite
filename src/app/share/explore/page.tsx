// src/app/share/explore/page.tsx (Server Component Wrapper)
import { getAvailablePosts } from "@/app/actions/share-actions";
import SharePageClient from "../SharePageClient";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/layout/PageHeader";
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Handshake } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function ExploreSharePage() {
    const session = await getSession();
    if (!session?.userId) redirect('/login');

    const posts = await getAvailablePosts();

    const userName = (session.fullName && typeof session.fullName === 'string') ? session.fullName : 'User';

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={userName} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <div className="flex justify-between items-center mb-8">
                    <PageHeader
                        title="Explore Community Share"
                        subtitle="Browse food items shared by your local community."
                    />
                    <Link href="/share/claims">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold shadow-md">
                            <Handshake className="w-5 h-5 mr-2" />
                            My Claims
                        </Button>
                    </Link>
                </div>
                {/* **THE FIX**: The client component is now wrapped in a div that can be centered if needed, but the grid itself will handle the layout. */}
                <div className="max-w-7xl mx-auto w-full">
                    <SharePageClient initialPosts={posts} />
                </div>
            </main>
            <Footer />
        </div>
    );
}