"use server";

import { prisma } from "@/lib/prisma";

// 1. Get all Unique Categories (for the filter buttons)
export async function getResourceCategories() {
    const categories = await prisma.resource.findMany({
        select: { category: true },
        distinct: ['category'], // distinct removes duplicates
        orderBy: { category: 'asc' }
    });
    return categories.map((c) => c.category);
}

// 2. Get Resources (Filtered or All)
export async function getResources(category?: string) {
    if (category && category !== "All") {
        return await prisma.resource.findMany({
            where: {
                category: {
                    equals: category,
                    mode: 'insensitive' // Handles "dairy" vs "Dairy" safely
                }
            },
            orderBy: { title: 'asc' }
        });
    }
    // Return all if no category selected
    return await prisma.resource.findMany({
        orderBy: { title: 'asc' }
    });
}
