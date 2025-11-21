// src/app/logs/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/retroui/Card';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';

export const dynamic = 'force-dynamic';

async function getLogs(userId: string) {
    return await prisma.consumptionLog.findMany({
        where: { userId },
        orderBy: { loggedAt: 'desc' },
    });
}

export default async function LogsPage() {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        redirect('/login');
    }

    const userId = session.userId as string;
    const logs = await getLogs(userId);
    const userName = (session.fullName && typeof session.fullName === 'string') ? session.fullName : 'User';

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={userName} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="Consumption Logs"
                    subtitle={`A history of all ${logs.length} items you've logged.`}
                />

                <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-muted/10 border-b-2 border-border">
                                <tr>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Item Name</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Category</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Quantity</th>
                                    <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Logged At</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log) => (
                                    <tr key={log.id} className="border-b-2 border-border/20 last:border-b-0 hover:bg-muted/10">
                                        <td className="p-4 font-medium text-foreground">{log.itemName}</td>
                                        <td className="p-4 text-muted-foreground">{log.category}</td>
                                        <td className="p-4 font-medium text-foreground">{log.quantity}</td>
                                        <td className="p-4 text-muted-foreground">{new Date(log.loggedAt).toLocaleString()}</td>
                                    </tr>
                                ))}
                                {logs.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="p-12 text-center border-t-2 border-border/20">
                                            <p className="font-bold text-muted-foreground">You haven't logged any consumption yet.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </main>
            <Footer />
        </div>
    );
}