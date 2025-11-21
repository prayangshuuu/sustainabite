// src/app/actions/recipe-actions.ts
"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GoogleGenAI } from "@google/genai";
import { addDays, isBefore } from "date-fns";

// Ensure the API key is loaded. If not, this will throw an error early.
if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
}

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const ai = new GoogleGenAI({});

export async function generateRecipes() {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        throw new Error("Unauthorized: You must be logged in to generate recipes.");
    }
    const userId = session.userId as string;

    const inventory = await prisma.inventoryItem.findMany({
        where: { userId: userId },
        orderBy: { expiryDate: 'asc' },
    });

    if (inventory.length === 0) {
        throw new Error("Your inventory is empty. Add some items to get started!");
    }

    const threeDaysFromNow = addDays(new Date(), 3);
    const urgentItems = inventory
        .filter(item => isBefore(new Date(item.expiryDate), threeDaysFromNow))
        .map(item => item.name);
    
    const availableItems = inventory
        .filter(item => !isBefore(new Date(item.expiryDate), threeDaysFromNow))
        .map(item => item.name);

    const prompt = `
        You are a helpful recipe assistant for an app called "Sustainabite" that helps users reduce food waste.
        Your response must be ONLY a valid JSON array and nothing else. Do not include markdown formatting like \`\`\`json or any introductory text.

        My urgent ingredients that are expiring soon are: [${urgentItems.join(', ')}].
        My other available ingredients are: [${availableItems.join(', ')}].

        Generate 3 distinct recipes that prioritize using the "urgent" ingredients first. You can also use the "available" ingredients.
        Assume basic pantry staples like oil, salt, pepper, and common spices are available.
        
        The JSON array should follow this exact structure:
        [
            {
                "title": "Recipe Title",
                "difficulty": "Easy",
                "time": "30 mins",
                "ingredientsUsed": ["Ingredient 1", "Ingredient 2"],
                "instructions": ["Step 1...", "Step 2..."]
            }
        ]
    `;

    try {
        // **THE FIX**: Using gemini-2.5-flash with the new @google/genai SDK
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        
        if (!response.text) {
            throw new Error("AI response was empty. Please try again.");
        }
        
        const text = response.text;

        // Clean the response in case it has markdown formatting
        let cleanedText = text.trim();
        if (cleanedText.startsWith('```json')) {
            cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleanedText.startsWith('```')) {
            cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }

        const recipes = JSON.parse(cleanedText);
        
        // Save all generated recipes to database (with error handling in case models aren't generated yet)
        let savedRecipeIds: string[] = [];
        try {
            const savedRecipes = await Promise.all(
                recipes.map((recipe: any) =>
                    (prisma as any).generatedRecipe.create({
                        data: {
                            userId: userId,
                            title: recipe.title,
                            difficulty: recipe.difficulty,
                            time: recipe.time,
                            ingredientsUsed: recipe.ingredientsUsed,
                            instructions: recipe.instructions,
                        },
                    })
                )
            );
            savedRecipeIds = savedRecipes.map((r: any) => r.id);
        } catch (dbError: any) {
            // If database models aren't ready, just log and continue
            console.warn("Could not save recipes to database. Run 'npx prisma generate' and 'npx prisma db push':", dbError.message);
        }
        
        // Return both recipes and inventory item names for highlighting
        const inventoryItemNames = inventory.map(item => item.name);
        
        return {
            recipes,
            inventory: inventoryItemNames,
            savedRecipeIds: savedRecipeIds
        };
    } catch (error: any) {
        // **THE FIX**: Provide a much more helpful error message.
        console.error("Error calling Gemini API:", error);
        if (error.message?.includes('404') || error.status === 404) {
             throw new Error("The AI model was not found. This is likely an issue with your API key's permissions or region. Please verify your key in Google AI Studio.");
        }
        if (error.message?.includes('JSON')) {
            throw new Error("Failed to parse AI response. Please try again.");
        }
        throw new Error("Failed to generate recipes from AI. Please try again.");
    }
}

export async function markRecipeAsTried(recipeId: string) {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        throw new Error("Unauthorized: You must be logged in.");
    }
    const userId = session.userId as string;

    try {
        // Check if recipe exists and belongs to user
        const recipe = await (prisma as any).generatedRecipe.findUnique({
            where: { id: recipeId, userId: userId },
        });

        if (!recipe) {
            throw new Error("Recipe not found.");
        }

        // Check if already tried
        const existingTried = await (prisma as any).recipeTried.findUnique({
            where: { generatedRecipeId: recipeId },
        });

        if (existingTried) {
            return { success: true, message: "Recipe already marked as tried." };
        }

        // Mark as tried
        await (prisma as any).recipeTried.create({
            data: {
                userId: userId,
                generatedRecipeId: recipeId,
            },
        });

        return { success: true, message: "Recipe marked as tried!" };
    } catch (error: any) {
        if (error.message?.includes('not found') || error.message?.includes('Recipe not found')) {
            throw error;
        }
        // If database models aren't ready, still return success for UI
        console.warn("Could not save tried recipe to database. Run 'npx prisma generate' and 'npx prisma db push':", error.message);
        return { success: true, message: "Recipe marked as tried! (Note: Database not ready - run prisma commands)" };
    }
}

export async function getUserRecipeHistory() {
    const session = await getSession();
    if (!session?.userId || typeof session.userId !== 'string') {
        throw new Error("Unauthorized: You must be logged in.");
    }
    const userId = session.userId as string;

    try {
        const recipes = await (prisma as any).generatedRecipe.findMany({
            where: { userId: userId },
            include: {
                triedRecipe: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return recipes.map((recipe: any) => ({
            id: recipe.id,
            title: recipe.title,
            difficulty: recipe.difficulty,
            time: recipe.time,
            ingredientsUsed: recipe.ingredientsUsed as string[],
            instructions: recipe.instructions as string[],
            createdAt: recipe.createdAt,
            isTried: !!recipe.triedRecipe,
            triedAt: recipe.triedRecipe?.triedAt || null,
        }));
    } catch (error: any) {
        // If database models aren't ready, return empty array
        console.warn("Could not load recipe history. Run 'npx prisma generate' and 'npx prisma db push':", error.message);
        return [];
    }
}

export async function getAllRecipes() {
    const session = await getSession();
    if (!session?.userId || session.role !== 'ADMIN') {
        throw new Error("Unauthorized: Admin access required.");
    }

    try {
        const recipes = await (prisma as any).generatedRecipe.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                    },
                },
                triedRecipe: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return recipes.map((recipe: any) => ({
            id: recipe.id,
            title: recipe.title,
            difficulty: recipe.difficulty,
            time: recipe.time,
            ingredientsUsed: recipe.ingredientsUsed as string[],
            instructions: recipe.instructions as string[],
            createdAt: recipe.createdAt,
            user: recipe.user,
            isTried: !!recipe.triedRecipe,
            triedAt: recipe.triedRecipe?.triedAt || null,
        }));
    } catch (error: any) {
        // If database models aren't ready, return empty array
        console.warn("Could not load all recipes. Run 'npx prisma generate' and 'npx prisma db push':", error.message);
        return [];
    }
}

export async function deleteRecipe(recipeId: string) {
    const session = await getSession();
    if (!session?.userId || session.role !== 'ADMIN') {
        throw new Error("Unauthorized: Admin access required.");
    }

    try {
        // Delete the tried recipe first (if exists) due to foreign key constraint
        await (prisma as any).recipeTried.deleteMany({
            where: { generatedRecipeId: recipeId },
        });

        // Then delete the recipe
        await (prisma as any).generatedRecipe.delete({
            where: { id: recipeId },
        });

        return { success: true, message: "Recipe deleted successfully." };
    } catch (error: any) {
        console.error("Error deleting recipe:", error);
        throw new Error("Failed to delete recipe. " + error.message);
    }
}

export async function updateRecipe(recipeId: string, data: {
    title?: string;
    difficulty?: string;
    time?: string;
    ingredientsUsed?: string[];
    instructions?: string[];
}) {
    const session = await getSession();
    if (!session?.userId || session.role !== 'ADMIN') {
        throw new Error("Unauthorized: Admin access required.");
    }

    try {
        const updateData: any = {};
        if (data.title !== undefined) updateData.title = data.title;
        if (data.difficulty !== undefined) updateData.difficulty = data.difficulty;
        if (data.time !== undefined) updateData.time = data.time;
        if (data.ingredientsUsed !== undefined) updateData.ingredientsUsed = data.ingredientsUsed;
        if (data.instructions !== undefined) updateData.instructions = data.instructions;

        const updated = await (prisma as any).generatedRecipe.update({
            where: { id: recipeId },
            data: updateData,
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                    },
                },
                triedRecipe: true,
            },
        });

        return {
            success: true,
            message: "Recipe updated successfully.",
            recipe: {
                id: updated.id,
                title: updated.title,
                difficulty: updated.difficulty,
                time: updated.time,
                ingredientsUsed: updated.ingredientsUsed as string[],
                instructions: updated.instructions as string[],
                createdAt: updated.createdAt,
                user: updated.user,
                isTried: !!updated.triedRecipe,
                triedAt: updated.triedRecipe?.triedAt || null,
            }
        };
    } catch (error: any) {
        console.error("Error updating recipe:", error);
        throw new Error("Failed to update recipe. " + error.message);
    }
}

export async function getRecipeById(recipeId: string) {
    const session = await getSession();
    if (!session?.userId || session.role !== 'ADMIN') {
        throw new Error("Unauthorized: Admin access required.");
    }

    try {
        const recipe = await (prisma as any).generatedRecipe.findUnique({
            where: { id: recipeId },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                    },
                },
                triedRecipe: true,
            },
        });

        if (!recipe) {
            throw new Error("Recipe not found.");
        }

        return {
            id: recipe.id,
            title: recipe.title,
            difficulty: recipe.difficulty,
            time: recipe.time,
            ingredientsUsed: recipe.ingredientsUsed as string[],
            instructions: recipe.instructions as string[],
            createdAt: recipe.createdAt,
            user: recipe.user,
            isTried: !!recipe.triedRecipe,
            triedAt: recipe.triedRecipe?.triedAt || null,
        };
    } catch (error: any) {
        console.error("Error fetching recipe:", error);
        throw new Error("Failed to fetch recipe. " + error.message);
    }
}