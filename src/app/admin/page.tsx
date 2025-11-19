// src/app/admin/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/retroui/Card';
import { Users, Image, BookText } from 'lucide-react';
import Link from 'next/link';

const StatCard = ({ title, value, icon, href }: { title: string, value: string, icon: React.ReactNode, href: string }) => (
    <Link href={href}>
        <Card className="border-2 border-border shadow-md rounded-none bg-card p-6 flex items-center justify-between transition-all hover:-translate-y-1 hover:shadow-lg">
            <div>
                <p className="text-sm font-bold uppercase text-muted-foreground">{title}</p>
                <p className="text-3xl font-head font-bold text-foreground">{value}</p>
            </div>
            <div className="w-12 h-12 bg-primary border-2 border-border flex items-center justify-center">
                {icon}
            </div>
        </Card>
    </Link>
);

export default async function AdminDashboardPage() {
    // In the future, you can fetch real data here.
    // const userCount = await prisma.user.count();
    // const scanCount = await prisma.imageUpload.count();
    // const logCount = await prisma.consumptionLog.count();

    return (
        <div>
            <PageHeader
                title="Admin Dashboard"
                subtitle="Overview of the application's data and activities."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    title="Total Users" 
                    value={"0"} // Replace with userCount
                    icon={<Users className="w-6 h-6 text-primary-foreground" />}
                    href="/admin/users"
                />
                <StatCard 
                    title="Total Scans" 
                    value={"0"} // Replace with scanCount
                    icon={<Image className="w-6 h-6 text-primary-foreground" />}
                    href="/admin/scans"
                />
                <StatCard 
                    title="Total Logs" 
                    value={"0"} // Replace with logCount
                    icon={<BookText className="w-6 h-6 text-primary-foreground" />}
                    href="/admin/logs"
                />
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-head font-bold mb-4">Quick Actions</h3>
                <p className="text-muted-foreground">More features coming soon...</p>
                {/* You can add buttons for quick actions here later */}
            </div>
        </div>
    );
}