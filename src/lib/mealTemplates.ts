export type MealTemplate = {
    id: string;
    name: string;
    mealType: "Breakfast" | "Lunch" | "Dinner";
    ingredients: Array<{ name: string; quantity: number; unit: string }>;
    diet: "omnivore" | "vegetarian" | "low_meat";
    tags: string[]; // e.g., ["protein","veggie"]
    relativeCost: "low" | "medium" | "high";
};

export const MEAL_TEMPLATES: MealTemplate[] = [
    {
        id: "omelette-toast",
        name: "Omelette & Toast",
        mealType: "Breakfast",
        diet: "omnivore",
        tags: ["protein", "veggie"],
        relativeCost: "low",
        ingredients: [
            { name: "egg", quantity: 2, unit: "pcs" },
            { name: "bread", quantity: 2, unit: "slice" },
            { name: "bell pepper", quantity: 0.25, unit: "kg" },
        ],
    },
    {
        id: "fruit-oats",
        name: "Fruit & Oats Bowl",
        mealType: "Breakfast",
        diet: "vegetarian",
        tags: ["veggie"],
        relativeCost: "low",
        ingredients: [
            { name: "oats", quantity: 0.1, unit: "kg" },
            { name: "milk", quantity: 0.2, unit: "l" },
            { name: "banana", quantity: 1, unit: "pcs" },
        ],
    },
    {
        id: "lentil-curry",
        name: "Lentil Curry & Rice",
        mealType: "Lunch",
        diet: "vegetarian",
        tags: ["protein", "veggie"],
        relativeCost: "low",
        ingredients: [
            { name: "lentils", quantity: 0.15, unit: "kg" },
            { name: "rice", quantity: 0.2, unit: "kg" },
            { name: "tomato", quantity: 0.2, unit: "kg" },
            { name: "onion", quantity: 0.1, unit: "kg" },
        ],
    },
    {
        id: "chicken-stirfry",
        name: "Chicken & Veggie Stir-fry",
        mealType: "Dinner",
        diet: "omnivore",
        tags: ["protein", "veggie"],
        relativeCost: "high",
        ingredients: [
            { name: "chicken", quantity: 0.25, unit: "kg" },
            { name: "mixed vegetables", quantity: 0.3, unit: "kg" },
            { name: "rice", quantity: 0.2, unit: "kg" },
            { name: "soy sauce", quantity: 0.05, unit: "l" },
        ],
    },
    {
        id: "bean-tacos",
        name: "Bean & Veggie Tacos",
        mealType: "Dinner",
        diet: "low_meat",
        tags: ["protein", "veggie"],
        relativeCost: "medium",
        ingredients: [
            { name: "beans", quantity: 0.2, unit: "kg" },
            { name: "tortilla", quantity: 3, unit: "pcs" },
            { name: "lettuce", quantity: 0.1, unit: "kg" },
            { name: "tomato", quantity: 0.15, unit: "kg" },
        ],
    },
    {
        id: "veggie-fried-rice",
        name: "Veggie Fried Rice",
        mealType: "Lunch",
        diet: "vegetarian",
        tags: ["veggie"],
        relativeCost: "low",
        ingredients: [
            { name: "rice", quantity: 0.25, unit: "kg" },
            { name: "egg", quantity: 1, unit: "pcs" },
            { name: "mixed vegetables", quantity: 0.25, unit: "kg" },
            { name: "soy sauce", quantity: 0.03, unit: "l" },
        ],
    },
    {
        id: "pasta-primavera",
        name: "Pasta Primavera",
        mealType: "Dinner",
        diet: "low_meat",
        tags: ["veggie"],
        relativeCost: "medium",
        ingredients: [
            { name: "pasta", quantity: 0.2, unit: "kg" },
            { name: "mixed vegetables", quantity: 0.3, unit: "kg" },
            { name: "olive oil", quantity: 0.03, unit: "l" },
        ],
    },
    {
        id: "yogurt-parfait",
        name: "Yogurt Parfait",
        mealType: "Breakfast",
        diet: "vegetarian",
        tags: ["veggie"],
        relativeCost: "low",
        ingredients: [
            { name: "yogurt", quantity: 0.2, unit: "kg" },
            { name: "granola", quantity: 0.05, unit: "kg" },
            { name: "berries", quantity: 0.1, unit: "kg" },
        ],
    },
];

export const INGREDIENT_COSTS: Record<string, number> = {
    rice: 3,
    lentils: 4,
    egg: 0.4,
    bread: 2,
    "bell pepper": 2.5,
    oats: 3,
    milk: 1.5,
    banana: 0.5,
    tomato: 2,
    onion: 1.5,
    chicken: 6,
    "mixed vegetables": 3.5,
    "soy sauce": 1,
    beans: 3,
    tortilla: 0.8,
    lettuce: 2,
    pasta: 2.5,
    "olive oil": 1.2,
    yogurt: 2.5,
    granola: 3,
    berries: 4,
};

