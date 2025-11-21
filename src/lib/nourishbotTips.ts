export type NourishBotTip = {
    category: "leftovers" | "budget" | "nutrition" | "storage" | "environment" | "sharing";
    tags: string[];
    text: string;
};

export const NOURISHBOT_TIPS: NourishBotTip[] = [
    {
        category: "leftovers",
        tags: ["rice", "pasta", "grains"],
        text: "Leftover grains (rice, quinoa, pasta) can become fried rice, grain bowls, or frittatas. Cool quickly and store in shallow containers."
    },
    {
        category: "budget",
        tags: ["cheap", "budget", "plan"],
        text: "Plan budget meals by overlapping ingredients across dishes (e.g., roast vegetables one night, turn leftovers into soup or wraps the next day)."
    },
    {
        category: "nutrition",
        tags: ["balance", "protein", "fiber"],
        text: "Balance plates with 1/2 veggies, 1/4 protein, 1/4 whole grains. Frozen vegetables and beans are affordable ways to boost fiber and nutrients."
    },
    {
        category: "storage",
        tags: ["fridge", "storage", "prep"],
        text: "Store herbs upright in a glass of water, wrap leafy greens in a towel inside containers, and label leftovers with dates to reduce waste."
    },
    {
        category: "environment",
        tags: ["footprint", "impact", "climate"],
        text: "Eating seasonal produce and minimizing meat-heavy meals can lower a household's footprint. Saving 1 kg of food waste prevents ~2.5 kg of CO2e."
    },
    {
        category: "sharing",
        tags: ["community", "share", "surplus"],
        text: "Share surplus food safely by keeping perishables chilled, labeling allergens, and coordinating hand-offs quickly with neighbors or community groups."
    },
];

