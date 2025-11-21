// src/app/admin/layout.tsx
import { Footer } from '@/components/layout/Footer';
import { AdminNav } from '@/components/layout/AdminNav';
import { AdminNavbar } from '@/components/layout/AdminNavbar'; // Import the new AdminNavbar
import { getUserData } from '@/app/actions/dashboard-actions';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Re-check session and role for security
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
        // This is a hard redirect for non-admins trying to access the layout
        redirect('/login'); 
    }

    const userData = await getUserData();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            {/* Use the new AdminNavbar for a distinct admin experience */}
            <AdminNavbar adminName={userData?.user?.fullName || 'Admin'} />

            {/* Main content area */}
            <main className="container mx-auto p-4 md:p-8 flex-1">
                
                {/* Admin-specific navigation bar */}
                <AdminNav />

                {/* Page content goes here */}
                <div>
                    {children}
                </div>
            </main>

            <Footer />
        </div>
    );
}