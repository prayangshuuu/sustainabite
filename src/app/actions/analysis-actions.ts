// src/app/actions/analysis-actions.ts
"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { subDays, format } from 'date-fns';
import { getSystemSettings } from './admin-actions';

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function analyzeConsumptionPatterns() {
    const session = await getSession();
    if (!session?.userId) throw new Error("Unauthorized");

    const settings = await getSystemSettings();
    const config = settings.analyzerConfig as any || {};
    if (!settings.enableConsumptionAnalyzer) {
        throw new Error("Consumption Analyzer is disabled by the administrator.");
    }

    const thirtyDaysAgo = subDays(new Date(), 30);
    const [consumptionLogs, inventory] = await Promise.all([
        prisma.consumptionLog.findMany({
            where: { userId: session.userId, loggedAt: { gte: thirtyDaysAgo } },
            orderBy: { loggedAt: 'asc' },
        }),
        prisma.inventoryItem.findMany({
            where: { userId: session.userId },
            orderBy: { expiryDate: 'asc' },
        })
    ]);

    if (consumptionLogs.length < 3) {
        throw new Error("Not enough consumption data to analyze. Keep logging your items!");
    }

    const formattedConsumption = consumptionLogs.map(log => ({
        item: log.itemName,
        category: log.category,
        dayOfWeek: format(log.loggedAt, 'EEEE'),
    }));

    const formattedInventory = inventory.map(item => ({
        item: item.name,
        category: item.category,
        expiryDate: format(item.expiryDate, 'yyyy-MM-dd'),
    }));

    const prompt = `
        You are an AI Consumption Pattern Analyzer for "Sustainabite".
        Your response must be ONLY a valid JSON object. Do not include markdown formatting.

        User's consumption logs (last 30 days): ${JSON.stringify(formattedConsumption)}
        User's current inventory: ${JSON.stringify(formattedInventory)}

        Based on this data, generate the following analysis. Only include a key if its corresponding feature is enabled in the config.

        Enabled Features:
        - Weekly Trends: ${config.weeklyTrends}
        - Waste Prediction: ${config.wastePrediction}
        - Imbalance Flags: ${config.imbalanceFlags}
        - Heatmap Data: ${config.heatmap}

        JSON Structure:
        {
          ${config.weeklyTrends ? `"weeklyTrends": [{"day": "e.g., Weekend", "category": "e.g., Fruits", "insight": "High fruit intake on weekends."}],` : ''}
          ${config.wastePrediction ? `"wastePrediction": [{"item": "ItemName", "expiryDate": "YYYY-MM-DD", "riskScore": 0.85, "reason": "Low consumption rate for this category."}],` : ''}
          ${config.imbalanceFlags ? `"imbalanceFlags": [{"type": "low_veggies", "severity": "Medium", "message": "Vegetable consumption is lower than other categories."}],` : ''}
          ${config.heatmap ? `"heatmapData": [{"day": "Monday", "category": "Fruits", "value": 0.7}, {"day": "Tuesday", "category": "Fruits", "value": 0.2}],` : ''}
          "overallSummary": "A brief, actionable summary of the user's habits."
        }
    `;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        console.log("Gemini Raw Response (Analysis):", text);
        return JSON.parse(text);
    } catch (error) {
        console.error("Error calling Gemini API for analysis:", error);
        if ((error as any).message.includes('404')) {
             throw new Error("The AI model was not found. This is likely an issue with your API key's permissions or region.");
        }
        throw new Error("Failed to generate consumption analysis from AI.");
    }
}