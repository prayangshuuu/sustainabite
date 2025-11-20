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
    if (!session?.userId) {
        throw new Error("Unauthorized: You must be logged in to generate recipes.");
    }

    const inventory = await prisma.inventoryItem.findMany({
        where: { userId: session.userId },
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
        
        // Return both recipes and inventory item names for highlighting
        const inventoryItemNames = inventory.map(item => item.name);
        
        return {
            recipes,
            inventory: inventoryItemNames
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