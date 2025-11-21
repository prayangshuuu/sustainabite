"use client";

import { useState, useTransition } from "react";
import { analyzeNutrientGapsWithInsights, type NutrientGapResult } from "@/app/actions/nutrient-gap-actions";
import { Card } from "@/components/retroui/Card";
import { Button } from "@/components/retroui/Button";
import { Badge } from "@/components/retroui/Badge";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
    initialData: NutrientGapResult & { insights?: string; suggestions?: string[] };
}

const statusColors: Record<string, string> = {
    "Likely Adequate": "bg-green-500 text-white",
    "Potentially Low": "bg-amber-500 text-white",
    "Likely Gap": "bg-destructive text-destructive-foreground",
    "Insufficient Data": "bg-muted text-muted-foreground",
};

export default function NutrientGapsClient({ initialData }: Props) {
    const [data, setData] = useState(initialData);
    const [isPending, startTransition] = useTransition();

    const handleRefresh = () => {
        startTransition(async () => {
            try {
                const refreshed = await analyzeNutrientGapsWithInsights();
                setData(refreshed);
            } catch (error: any) {
                toast.error("Unable to refresh nutrient gaps", {
                    description: error?.message || "Please try again soon.",
                });
            }
        });
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between bg-gradient-to-r from-background via-muted/30 to-background border border-border p-4 shadow-sm rounded-none">
                <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold">
                        Last 14 days
                    </p>
                    <p className="text-sm text-muted-foreground">
                        We analyze your logged meals for key nutrient categories. Guidance only.
                    </p>
                </div>
                <Button
                    onClick={handleRefresh}
                    disabled={isPending}
                    className="rounded-none border-2 border-border font-bold flex items-center gap-2 w-full lg:w-auto justify-center"
                >
                    {isPending ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" /> Reanalyzing…
                        </>
                    ) : (
                        "Reanalyze My Diet"
                    )}
                </Button>
            </div>

            <Card className="border-2 border-border rounded-none shadow-lg p-6 bg-card/80 space-y-4 w-full">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase font-bold text-muted-foreground">
                            Likely nutrient gaps (last 2 weeks)
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Status based on {data.coverage.filter((entry) => entry.coverage !== null).length} categories with enough data.
                        </p>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {data.coverage.map((entry) => (
                        <div key={entry.category} className="border border-border rounded-none p-5 bg-background/90 shadow-sm flex flex-col gap-3">
                            <p className="font-head font-bold text-xl">{entry.label}</p>
                            <div className="text-sm text-muted-foreground space-y-1">
                                <p>
                                    {entry.coverage != null
                                        ? `${Math.round(entry.coverage * 100)}% of meals included this`
                                        : "Not enough data"}
                                </p>
                                <div className="w-full bg-muted/30 h-1.5">
                                    <div
                                        className="h-1.5 bg-primary"
                                        style={{
                                            width: `${entry.coverage != null ? Math.min(100, entry.coverage * 100) : 0}%`,
                                        }}
                                    />
                                </div>
                            </div>
                            <Badge className={`rounded-none w-fit px-4 border border-border ${statusColors[entry.status]}`}>
                                {entry.status}
                            </Badge>
                        </div>
                    ))}
                </div>
            </Card>

            <Card className="border-2 border-border rounded-none shadow-md p-6 bg-card/80">
                <p className="text-xs uppercase font-bold text-muted-foreground mb-2">Overview</p>
                {data.insights ? (
                    <p className="text-sm text-foreground whitespace-pre-wrap">{data.insights}</p>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        We couldn’t load AI insights right now. Try reanalyzing later.
                    </p>
                )}
            </Card>

            <Card className="border-2 border-border rounded-none shadow-md p-6 bg-card/80">
                <p className="text-xs uppercase font-bold text-muted-foreground mb-2">
                    Suggested foods & meals
                </p>
                {data.suggestions ? (
                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                        {data.suggestions.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Try adding more vegetables, fruits, whole grains, and protein-rich foods to improve balance.
                    </p>
                )}
            </Card>
        </div>
    );
}

