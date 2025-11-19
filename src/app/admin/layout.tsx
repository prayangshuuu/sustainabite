// src/app/admin/layout.tsx
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { AdminNav } from '@/components/layout/AdminNav';
import { getUserData } from '@/app/actions/dashboard-actions';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const userData = await getUserData();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            {/* Use the same navbar as the rest of the app for consistency */}
            <UserNavbar userName={userData?.user?.fullName || 'Admin'} />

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