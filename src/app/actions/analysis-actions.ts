// src/app/actions/analysis-actions.ts
"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addDays } from "date-fns";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { subDays, format, startOfWeek, endOfWeek } from 'date-fns';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function analyzeConsumptionPatterns() {
    const session = await getSession();
    if (!session?.userId) {
        throw new Error("Unauthorized: You must be logged in to analyze patterns.");
    }

    // Fetch user's consumption logs for the last 30 days
    const thirtyDaysAgo = subDays(new Date(), 30);
    const consumptionLogs = await prisma.consumptionLog.findMany({
        where: {
            userId: session.userId,
            loggedAt: { gte: thirtyDaysAgo },
        },
        orderBy: { loggedAt: 'asc' },
    });

    // Fetch user's current inventory items expiring in the next 7 days
    const sevenDaysFromNow = addDays(new Date(), 7);
    const inventoryExpiringSoon = await prisma.inventoryItem.findMany({
        where: {
            userId: session.userId,
            expiryDate: { lte: sevenDaysFromNow, gte: new Date() },
        },
        orderBy: { expiryDate: 'asc' },
    });

    if (consumptionLogs.length === 0 && inventoryExpiringSoon.length === 0) {
        throw new Error("Not enough data to analyze. Start logging consumption and adding inventory!");
    }

    // Prepare data for AI prompt
    const formattedConsumption = consumptionLogs.map(log => ({
        item: log.itemName,
        category: log.category,
        quantity: log.quantity,
        date: format(log.loggedAt, 'yyyy-MM-dd'),
    }));

    const formattedInventory = inventoryExpiringSoon.map(item => ({
        item: item.name,
        category: item.category,
        quantity: item.quantity,
        expiry: format(item.expiryDate, 'yyyy-MM-dd'),
    }));

    const prompt = `
        You are an AI Consumption Pattern Analyzer for a food waste reduction app called "Sustainabite".
        Your goal is to identify trends, predict waste, and suggest improvements based on user's consumption and inventory data.
        Your response must be ONLY a valid JSON object and nothing else. Do not include markdown formatting like \`\`\`json or any introductory text.

        Here is the user's consumption history for the last 30 days:
        ${JSON.stringify(formattedConsumption, null, 2)}

        Here are the user's inventory items expiring in the next 7 days:
        ${JSON.stringify(formattedInventory, null, 2)}

        Please provide the following analysis in a single JSON object:

        {
            "weeklyTrends": [
                {
                    "week": "YYYY-MM-DD to YYYY-MM-DD",
                    "category": "CategoryName",
                    "totalQuantityConsumed": 10,
                    "insight": "High intake of fruits on weekends."
                }
            ],
            "categoryBalance": [
                {
                    "category": "CategoryName",
                    "consumptionLevel": "High" | "Medium" | "Low",
                    "recommendation": "Consider increasing vegetable intake."
                }
            ],
            "wastePrediction": [
                {
                    "item": "ItemName",
                    "category": "CategoryName",
                    "expiryDate": "YYYY-MM-DD",
                    "reason": "Historically low consumption of this item.",
                    "action": "Suggest using in a recipe or sharing."
                }
            ],
            "overallSummary": "Overall insights and actionable advice for the user."
        }
    `;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log("Gemini Raw Response (Analysis):", text);

        return JSON.parse(text);
    } catch (error: any) {
        console.error("Error calling Gemini API for analysis:", error);
        throw new Error("Failed to generate consumption analysis from AI. Please try again.");
    }
}