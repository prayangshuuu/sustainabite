"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { optimizeWeeklyMeals, MealOptimizerResult } from "@/app/actions/meal-optimizer-actions";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const dayOrder = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

export default function MealOptimizerClient() {
    const [budget, setBudget] = useState(60);
    const [people, setPeople] = useState(2);
    const [preference, setPreference] = useState<"none"|"vegetarian"|"low_meat"|"halal">("none");
    const [result, setResult] = useState<MealOptimizerResult | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleGenerate = () => {
        startTransition(async () => {
            try {
                const data = await optimizeWeeklyMeals({
                    weeklyBudget: budget,
                    people,
                    dietaryPreference: preference,
                });
                setResult(data);
            } catch (error: any) {
                toast.error("Unable to generate plan", {
                    description: error?.message || "Please try again soon.",
                });
            }
        });
    };

    return (
        <div className="space-y-8">
            <Card className="border-2 border-border rounded-none shadow-md p-6 bg-muted/20">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="text-xs uppercase font-bold text-muted-foreground">
                            Weekly budget
                        </label>
                        <input
                            type="number"
                            min={10}
                            value={budget}
                            onChange={(e) => setBudget(Number(e.target.value))}
                            className="w-full border border-border rounded-none px-3 py-2 bg-background"
                        />
                    </div>
                    <div>
                        <label className="text-xs uppercase font-bold text-muted-foreground">
                            People
                        </label>
                        <input
                            type="number"
                            min={1}
                            value={people}
                            onChange={(e) => setPeople(Number(e.target.value))}
                            className="w-full border border-border rounded-none px-3 py-2 bg-background"
                        />
                    </div>
                    <div>
                        <label className="text-xs uppercase font-bold text-muted-foreground">
                            Preference
                        </label>
                        <select
                            value={preference}
                            onChange={(e) => setPreference(e.target.value as any)}
                            className="w-full border border-border rounded-none px-3 py-2 bg-background"
                        >
                            <option value="none">No preference</option>
                            <option value="vegetarian">Vegetarian</option>
                            <option value="low_meat">Low meat</option>
                            <option value="halal">Halal friendly</option>
                        </select>
                    </div>
                    <div className="flex items-end">
                        <Button
                            onClick={handleGenerate}
                            disabled={isPending}
                            className="w-full rounded-none border-2 border-border font-bold"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    Generating…
                                </>
                            ) : (
                                "Generate Weekly Plan"
                            )}
                        </Button>
                    </div>
                </div>
            </Card>

            {result && (
                <div className="space-y-8">
                    <section className="space-y-4">
                        <div className="flex flex-col gap-2">
                            <h2 className="font-head text-2xl font-bold uppercase">
                                Optimized Weekly Meal Plan
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Uses {(result.inventoryUsageRatio * 100).toFixed(0)}% of your existing inventory and
                                costs ≈ ${result.totalCost.toFixed(2)} (budget ${budget}).
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {result.plan
                                .sort((a,b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day))
                                .map((day) => (
                                <Card key={day.day} className="border-2 border-border rounded-none p-4 space-y-3">
                                    <div className="flex justify-between items-center">
                                        <p className="font-head font-bold text-lg">{day.day}</p>
                                        <span className="text-xs uppercase tracking-wide text-muted-foreground">
                                            {day.meals.filter(meal => meal.ingredients.some(i => i.fromInventory)).length}/3 use inventory
                                        </span>
                                    </div>
                                    {day.meals.map((meal) => (
                                        <div key={meal.mealType} className="border border-border p-3 rounded-none bg-background/80">
                                            <p className="text-xs uppercase font-bold text-muted-foreground">
                                                {meal.mealType}
                                            </p>
                                            <p className="font-semibold">{meal.name}</p>
                                            <ul className="text-xs text-muted-foreground mt-1 space-y-1">
                                                {meal.ingredients.map((ing) => (
                                                    <li key={ing.name}>
                                                        {ing.name} • {ing.quantity.toFixed(2)} {ing.unit}{" "}
                                                        {ing.fromInventory ? (
                                                            <span className="text-green-600"> (inventory)</span>
                                                        ) : (
                                                            <span className="text-amber-600"> (buy)</span>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </Card>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-head text-2xl font-bold uppercase">
                            Shopping List & Estimated Costs
                        </h2>
                        {result.shoppingList.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Amazing! Your current inventory already covers this plan.
                            </p>
                        ) : (
                            <Card className="border-2 border-border rounded-none p-4 overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="text-left text-muted-foreground uppercase text-xs border-b border-border">
                                        <tr>
                                            <th className="py-2">Ingredient</th>
                                            <th>Category</th>
                                            <th>Quantity</th>
                                            <th>Cost</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.shoppingList.map((item) => (
                                            <tr key={item.name} className="border-b border-border/40 last:border-0">
                                                <td className="py-2 font-semibold">{item.name}</td>
                                                <td className="capitalize">{item.category}</td>
                                                <td>{item.quantity} {item.unit}</td>
                                                <td>${item.cost.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <p className="text-right text-sm font-bold mt-3">
                                    Total ≈ ${result.totalCost.toFixed(2)} ({result.totalCost > budget ? "over" : "within"} budget)
                                </p>
                            </Card>
                        )}
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-head text-2xl font-bold uppercase">
                            Tips & Alternatives
                        </h2>
                        <Card className="border-2 border-border rounded-none p-4 space-y-3">
                            {result.explanation ? (
                                <p className="text-sm text-foreground">{result.explanation}</p>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    We couldn’t load AI explanations right now. Try again later.
                                </p>
                            )}
                            {result.tips && (
                                <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                                    {result.tips.map((tip, idx) => (
                                        <li key={idx}>{tip}</li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </section>
                </div>
            )}
        </div>
    );
}

