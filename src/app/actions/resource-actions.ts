// app/actions/resource-actions.ts
"use server";

import { prisma } from "@/lib/prisma";

// Get all Unique Categories (for the filter buttons)
export async function getResourceCategories() {
    const categories = await prisma.resource.findMany({
        select: { category: true },
        distinct: ['category'], // distinct is a magic Prisma word that removes duplicates
    });
    return categories.map((c) => c.category);
}

// Get Resources (Filtered or All)
export async function getResources(category?: string) {
    if (category && category !== "All") {
        return await prisma.resource.findMany({
            where: { category },
        });
    }
    return await prisma.resource.findMany();
}