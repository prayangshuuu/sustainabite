// src/app/recipes/page.tsx
"use client";

import { useState, useTransition } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { Badge } from '@/components/retroui/Badge';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { generateRecipes } from '@/app/actions/recipe-actions';
import { ChefHat, Bot, Check, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { findBestMatch } from 'string-similarity';

interface Recipe {
    title: string;
    difficulty: string;
    time: string;
    ingredientsUsed: string[];
    instructions: string[];
}

const LoadingState = () => (
    <div className="text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
        <Bot className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
        <h3 className="font-head font-bold text-2xl text-foreground">CONSULTING THE MAINFRAME...</h3>
        <p className="text-muted-foreground mt-2">Our AI chef is analyzing your inventory to create delicious recipes.</p>
    </div>
);

const RecipeCard = ({ recipe, userInventory }: { recipe: Recipe, userInventory: string[] }) => {
    const isIngredientInInventory = (ingredient: string) => {
        if (!userInventory || userInventory.length === 0) {
            return false;
        }
        const inventoryLower = userInventory.map(i => i.toLowerCase());
        const { bestMatch } = findBestMatch(ingredient.toLowerCase(), inventoryLower);
        return bestMatch.rating > 0.7;
    };

    return (
        <Card className="border-2 border-border shadow-lg rounded-none bg-card flex flex-col overflow-hidden h-full">
            <div className="p-6 border-b-2 border-border">
                <div className="flex justify-between items-start gap-4">
                    <h3 className="font-head font-bold text-2xl text-foreground">{recipe.title}</h3>
                    <Badge className="bg-secondary text-secondary-foreground border-2 border-border rounded-none px-3 py-1 text-sm font-bold shadow-sm flex-shrink-0">
                        {recipe.difficulty}
                    </Badge>
                </div>
                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground font-bold">
                    <Clock className="w-4 h-4" />
                    <span>{recipe.time}</span>
                </div>
            </div>
            <div className="p-6 flex-1 space-y-6">
                <div>
                    <h4 className="font-bold uppercase tracking-wider text-sm mb-2">Ingredients Used</h4>
                    <ul className="space-y-1">
                        {recipe.ingredientsUsed.map((ing, i) => (
                            <li key={i} className={`flex items-center gap-2 font-medium ${isIngredientInInventory(ing) ? 'text-green-600' : 'text-muted-foreground'}`}>
                                <Check className="w-4 h-4" />
                                <span>{ing}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold uppercase tracking-wider text-sm mb-2">Instructions</h4>
                    <ol className="list-decimal list-inside space-y-2">
                        {recipe.instructions.map((step, i) => (
                            <li key={i} className="text-foreground">{step}</li>
                        ))}
                    </ol>
                </div>
            </div>
            <div className="p-4 bg-muted/10 border-t-2 border-border">
                <Button className="w-full border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md">
                    Cook This
                </Button>
            </div>
        </Card>
    );
};

export default function RecipesPage() {
    const [isPending, startTransition] = useTransition();
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [userInventory, setUserInventory] = useState<string[]>([]);

    const handleGenerate = () => {
        startTransition(async () => {
            try {
                const result = await generateRecipes();
                // The action now returns both recipes and inventory
                if (result && result.recipes) {
                    setRecipes(result.recipes);
                    setUserInventory(result.inventory || []);
                    toast.success("Recipes Generated!", { description: "Sustaina-Chef has created 3 new recipes for you." });
                } else {
                    // Fallback for old format (just array of recipes)
                    setRecipes(Array.isArray(result) ? result : []);
                }
            } catch (error: any) {
                toast.error("Generation Failed", { description: error.message || "Could not generate recipes." });
            }
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={"User"} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="Sustaina-Chef"
                    subtitle="AI-powered recipes based on your inventory to fight food waste."
                />

                {recipes.length === 0 && !isPending && (
                    <div className="text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
                        <ChefHat className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-bold text-xl text-foreground">Ready to cook something new?</h3>
                        <p className="text-muted-foreground mt-2 max-w-md mx-auto">Click the button to analyze your inventory and generate custom recipes that use up your expiring ingredients first.</p>
                        <Button onClick={handleGenerate} size="lg" className="mt-6 border-2 border-border rounded-none font-bold shadow-md">
                            Generate Recipes
                        </Button>
                    </div>
                )}

                {isPending && <LoadingState />}

                {recipes.length > 0 && !isPending && (
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {recipes.map((recipe, i) => (
                                <RecipeCard key={i} recipe={recipe} userInventory={userInventory} />
                            ))}
                        </div>
                         <div className="text-center">
                            <Button onClick={handleGenerate} size="lg" variant="secondary" className="border-2 border-border rounded-none font-bold shadow-md">
                                Generate New Recipes
                            </Button>
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}