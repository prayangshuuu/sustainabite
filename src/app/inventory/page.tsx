// src/app/inventory/page.tsx (Server Component Wrapper)
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { endOfDay, addDays } from 'date-fns';
import InventoryPageClient from './InventoryPageClient'; // Import the client component

export const dynamic = 'force-dynamic';

async function getInventoryData(userId: string, filter?: string) {
    const whereClause: any = { userId };

    if (filter === 'expiring') {
        whereClause.expiryDate = {
            lte: endOfDay(addDays(new Date(), 3)),
        };
    }

    const [user, inventory] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId } }),
        prisma.inventoryItem.findMany({
            where: whereClause,
            orderBy: { expiryDate: 'asc' },
        }),
    ]);

    if (!user) {
        redirect('/login');
    }

    return { user, inventory };
}

export default async function InventoryPageWrapper({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        redirect('/login');
    }

    const resolvedSearchParams = await searchParams;
    const userId = session.userId as string;
    const { user, inventory } = await getInventoryData(userId, resolvedSearchParams.filter);

    return (
        <InventoryPageClient 
            initialInventory={inventory} 
            user={user}
            filter={resolvedSearchParams.filter}
        />
    );
}