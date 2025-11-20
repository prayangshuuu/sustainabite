// src/app/recipes/history/page.tsx
"use client";

import { useState, useEffect, useTransition } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { Badge } from '@/components/retroui/Badge';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { getUserRecipeHistory, markRecipeAsTried } from '@/app/actions/recipe-actions';
import { ChefHat, Check, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { findBestMatch } from 'string-similarity';
import Link from 'next/link';
import { getUserData } from '@/app/actions/dashboard-actions';

interface Recipe {
    id: string;
    title: string;
    difficulty: string;
    time: string;
    ingredientsUsed: string[];
    instructions: string[];
    createdAt: Date;
    isTried: boolean;
    triedAt: Date | null;
}

const RecipeCard = ({ recipe, userInventory, onCookThis }: { recipe: Recipe, userInventory: string[], onCookThis: () => void }) => {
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
                    <div className="flex gap-2 flex-shrink-0">
                        {recipe.isTried && (
                            <Badge className="bg-green-500 text-white border-2 border-border rounded-none px-3 py-1 text-sm font-bold shadow-sm">
                                <CheckCircle className="w-3 h-3 mr-1" /> Tried
                            </Badge>
                        )}
                        <Badge className="bg-secondary text-secondary-foreground border-2 border-border rounded-none px-3 py-1 text-sm font-bold shadow-sm">
                            {recipe.difficulty}
                        </Badge>
                    </div>
                </div>
                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground font-bold">
                    <Clock className="w-4 h-4" />
                    <span>{recipe.time}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                    Generated: {new Date(recipe.createdAt).toLocaleDateString()}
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
                {recipe.isTried ? (
                    <Button disabled className="w-full border-2 border-border rounded-none font-bold bg-muted text-muted-foreground shadow-md">
                        ✓ Cooked on {new Date(recipe.triedAt!).toLocaleDateString()}
                    </Button>
                ) : (
                    <Button onClick={onCookThis} className="w-full border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md">
                        Cook This
                    </Button>
                )}
            </div>
        </Card>
    );
};

export default function RecipeHistoryPage() {
    const [isPending, startTransition] = useTransition();
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [userInventory, setUserInventory] = useState<string[]>([]);
    const [userName, setUserName] = useState<string>("User");

    useEffect(() => {
        const loadData = async () => {
            try {
                const [history, userData] = await Promise.all([
                    getUserRecipeHistory(),
                    getUserData(),
                ]);
                setRecipes(history);
                if (userData?.user) {
                    setUserName(userData.user.fullName);
                    setUserInventory(userData.inventory.map(item => item.name));
                }
            } catch (error: any) {
                toast.error("Failed to load history", { description: error.message });
            }
        };
        loadData();
    }, []);

    const handleCookThis = (recipeId: string) => {
        startTransition(async () => {
            try {
                await markRecipeAsTried(recipeId);
                setRecipes(prev => prev.map(r => 
                    r.id === recipeId ? { ...r, isTried: true, triedAt: new Date() } : r
                ));
                toast.success("Recipe Marked as Tried!", { description: "This recipe has been added to your tried recipes." });
            } catch (error: any) {
                toast.error("Failed to mark recipe", { description: error.message });
            }
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={userName} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="Recipe History"
                    subtitle="All recipes generated by Sustaina-Chef"
                />

                {recipes.length === 0 ? (
                    <div className="text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
                        <ChefHat className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-bold text-xl text-foreground">No recipes yet</h3>
                        <p className="text-muted-foreground mt-2">Generate your first recipe to see it here.</p>
                        <Link href="/recipes">
                            <Button className="mt-6 border-2 border-border rounded-none font-bold shadow-md">
                                Generate Recipes
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {recipes.map((recipe) => (
                                <RecipeCard 
                                    key={recipe.id} 
                                    recipe={recipe} 
                                    userInventory={userInventory}
                                    onCookThis={() => handleCookThis(recipe.id)}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}

