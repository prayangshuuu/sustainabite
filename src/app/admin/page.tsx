// src/app/admin/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/retroui/Card';
import { Users, Image, BookText, Wheat, BookOpen, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

const StatCard = ({ title, value, icon, href }: { title: string, value: string | number, icon: React.ReactNode, href: string }) => (
    <Link href={href} className="block group">
        <Card className="border-2 border-border shadow-lg rounded-none bg-card p-6 flex flex-col justify-between h-full transition-all group-hover:-translate-y-1 group-hover:shadow-xl">
            <div className="flex justify-between items-start">
                <p className="text-sm font-bold uppercase text-muted-foreground">{title}</p>
                <div className="w-10 h-10 bg-primary border-2 border-border flex items-center justify-center flex-shrink-0 transition-transform group-hover:rotate-6">
                    {icon}
                </div>
            </div>
            <p className="text-5xl font-head font-bold text-foreground mt-4">{value}</p>
        </Card>
    </Link>
);

const QuickAction = ({ href, title }: { href: string, title: string }) => (
    <Link href={href} className="block">
        <div className="flex items-center gap-3 p-4 bg-card border-2 border-border shadow-md rounded-none font-bold text-foreground hover:bg-muted/20 transition-colors">
            <PlusCircle className="w-5 h-5 text-primary" />
            <span>{title}</span>
        </div>
    </Link>
)

export default async function AdminDashboardPage() {
    const [userCount, scanCount, logCount, foodCount, resourceCount] = await Promise.all([
        prisma.user.count(),
        prisma.imageUpload.count(),
        prisma.consumptionLog.count(),
        prisma.foodReference.count(),
        prisma.resource.count(),
    ]);

    return (
        <div>
            <PageHeader
                title="Admin Dashboard"
                subtitle="Global overview of all data across the Sustainabite platform."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-12">
                <StatCard title="Users" value={userCount} icon={<Users className="w-5 h-5 text-primary-foreground" />} href="/admin/users" />
                <StatCard title="Scans" value={scanCount} icon={<Image className="w-5 h-5 text-primary-foreground" />} href="/admin/scans" />
                <StatCard title="Logs" value={logCount} icon={<BookText className="w-5 h-5 text-primary-foreground" />} href="/admin/logs" />
                <StatCard title="Foods" value={foodCount} icon={<Wheat className="w-5 h-5 text-primary-foreground" />} href="/admin/foods" />
                <StatCard title="Resources" value={resourceCount} icon={<BookOpen className="w-5 h-5 text-primary-foreground" />} href="/admin/resources" />
            </div>

            <div>
                <h2 className="text-2xl font-head font-bold mb-4">Quick Create</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    <QuickAction href="/admin/users/create" title="New User" />
                    <QuickAction href="/admin/scans/create" title="New Scan" />
                    <QuickAction href="/admin/logs/create" title="New Log" />
                    <QuickAction href="/admin/foods/create" title="New Food" />
                    <QuickAction href="/admin/resources/create" title="New Resource" />
                </div>
            </div>
        </div>
    );
}