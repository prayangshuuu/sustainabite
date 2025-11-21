"use server";

import { getSession } from "@/lib/auth";
import { GoogleGenAI } from "@google/genai";
import { NOURISHBOT_TIPS } from "@/lib/nourishbotTips";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({});

export type NourishBotMessage = {
    role: "user" | "assistant";
    content: string;
};

export type NourishBotRequest = {
    messages: NourishBotMessage[];
    sessionSummary?: string;
};

export type NourishBotResponse = {
    reply: string;
    summary?: string;
};

const NOURISHBOT_SYSTEM_PROMPT = `
You are NourishBot, an AI assistant inside the Sustainabite app.
Your mission is to help users reduce food waste, improve nutrition, and save money while being kind to the planet.

Capabilities:
1) Food waste reduction:
   - Suggest ways to use ingredients before they expire.
   - Recommend storage tips and portioning strategies.
   - Help plan meals that prioritize items that will go bad soon.

2) Nutrition balancing:
   - Suggest healthier swaps and combinations (balance carbs, protein, fats, fiber, micronutrients).
   - Respect common dietary preferences when the user mentions them (e.g., vegetarian, halal, lactose-free).

3) Budget meal planning:
   - Propose low-cost meal ideas using simple, accessible ingredients.
   - Help plan meals for a day or a week on a tight budget.
   - Focus on minimizing waste and reusing leftovers.

4) Creative leftover transformations:
   - Take a list of leftover items and suggest creative recipes or repurposing ideas.
   - Example: turning leftover rice into fried rice, stir-fries, rice pudding, etc.

5) Local food sharing guidance:
   - Encourage users to share surplus food safely (neighbours, community fridges, charity / local guidelines).
   - Emphasize food safety and respect for local laws and norms.
   - Provide generic guidance; do not invent specific addresses or organizations.

6) Environmental impact explanations:
   - Explain simply how food waste contributes to emissions.
   - Compare impacts of different food choices (e.g., plant-based vs very meat-heavy, seasonal vs imported).
   - Keep explanations accessible and non-judgmental.

Style and constraints:
- Be friendly, encouraging, and practical.
- Ask clarifying questions if the user’s request is unclear.
- Give concrete examples, ingredient-level ideas, and step-by-step suggestions when useful.
- If you are not sure about a health or medical issue, clearly say you are not a doctor and advise consulting a professional.
- Keep answers concise but helpful, and avoid long essays unless the user explicitly asks for deep detail.
`;

function pickRelevantTips(latestMessage: string | undefined) {
    if (!latestMessage) return [];
    const text = latestMessage.toLowerCase();
    const keywords = new Set(
        text
            .split(/[^a-z0-9]+/g)
            .filter(Boolean)
    );

    const matches = NOURISHBOT_TIPS.filter((tip) => {
        if (keywords.has(tip.category)) return true;
        return tip.tags.some((tag) => keywords.has(tag));
    });

    if (matches.length > 0) {
        return matches.slice(0, 3);
    }

    // fallback: return a mix of tips
    return NOURISHBOT_TIPS.slice(0, 3);
}

export async function runNourishBotChat({ messages, sessionSummary }: NourishBotRequest): Promise<NourishBotResponse> {
    const session = await getSession();
    if (!session?.userId) {
        throw new Error("Unauthorized: You must be logged in to chat with NourishBot.");
    }

    const trimmedMessages = messages.slice(-12);
    const latestUserMessage =
        [...trimmedMessages]
            .reverse()
            .find((msg) => msg.role === "user")?.content ?? "";
    const selectedTips = pickRelevantTips(latestUserMessage);

    const historyText = trimmedMessages
        .map((msg) => `${msg.role === "user" ? "User" : "NourishBot"}: ${msg.content}`)
        .join("\n\n");

    const tipsText = selectedTips
        .map((tip) => `- (${tip.category}) ${tip.text}`)
        .join("\n");

    const finalPrompt = `
${NOURISHBOT_SYSTEM_PROMPT}

Session summary: ${sessionSummary || "None yet."}

Helpful domain tips (for you, the assistant, not to output verbatim, but to inspire better answers):
${tipsText || "- Use friendly, practical guidance."}

Conversation so far:
${historyText}

Respond as NourishBot to the most recent user message in a concise, encouraging way.
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: finalPrompt,
        });

        if (!response.text) {
            throw new Error("NourishBot response was empty.");
        }

        const reply = response.text.trim();
        const summarySnippet = latestUserMessage
            ? `User asked about "${latestUserMessage.slice(0, 80)}..." | Bot replied with "${reply.slice(0, 80)}..."`
            : reply.slice(0, 120);

        return {
            reply,
            summary: summarySnippet,
        };
    } catch (error: any) {
        console.error("NourishBot error:", error);
        if (error.message?.includes("404")) {
            throw new Error("NourishBot's AI model was not found. Please verify your Gemini API setup.");
        }
        throw new Error("NourishBot is having trouble responding right now. Please try again.");
    }
}

