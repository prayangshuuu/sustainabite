"use client";

import { useState, useTransition } from "react";
import { WasteEstimatorData, recalcWasteEstimator } from "@/app/actions/waste-estimator-actions";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { Loader2, RefreshCcw, TrendingUp, Activity } from "lucide-react";
import { toast } from "sonner";

interface WasteEstimatorClientProps {
    initialData: WasteEstimatorData;
}

export default function WasteEstimatorClient({ initialData }: WasteEstimatorClientProps) {
    const [data, setData] = useState(initialData);
    const [isPending, startTransition] = useTransition();

    const handleRefresh = () => {
        startTransition(async () => {
            try {
                const refreshed = await recalcWasteEstimator();
                setData(refreshed);
                toast.success("Waste estimates updated");
            } catch (error: any) {
                toast.error("Unable to refresh", {
                    description: error?.message || "Please try again shortly.",
                });
            }
        });
    };

    const formatGrams = (grams: number) => {
        return grams >= 1000 ? `${(grams / 1000).toFixed(1)} kg` : `${grams.toLocaleString()} g`;
    };

    const formatMoney = (money: number) => {
        return `$${money.toFixed(2)}`;
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between bg-muted/20 border border-border px-4 py-3 rounded-none">
                <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold">
                        Real-time AI estimation
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        Generated from your inventory expiry patterns and community benchmarks.
                    </p>
                </div>
                <Button
                    onClick={handleRefresh}
                    disabled={isPending}
                    className="rounded-none border-2 border-border font-bold flex items-center gap-2 w-full lg:w-auto justify-center"
                >
                    {isPending ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" /> Recalculating…
                        </>
                    ) : (
                        <>
                            <RefreshCcw className="w-4 h-4" /> Recalculate Now
                        </>
                    )}
                </Button>
            </div>

            {/* Current summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <Card className="border-2 border-border rounded-none shadow-lg p-5 bg-gradient-to-b from-card to-card/60">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        Waste (week)
                    </p>
                    <h3 className="text-3xl font-head font-black mt-2 leading-tight">
                        {formatGrams(data.thisWeek.grams)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        ≈ {formatMoney(data.thisWeek.money)}
                    </p>
                </Card>
                <Card className="border-2 border-border rounded-none shadow-lg p-5 bg-gradient-to-b from-card to-card/60">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        Waste (month)
                    </p>
                    <h3 className="text-3xl font-head font-black mt-2 leading-tight">
                        {formatGrams(data.thisMonth.grams)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        ≈ {formatMoney(data.thisMonth.money)}
                    </p>
                </Card>
                <Card className="border-2 border-border rounded-none shadow-lg p-5 bg-gradient-to-b from-card to-card/60">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        Weekly projection
                    </p>
                    <h3 className="text-3xl font-head font-black mt-2 leading-tight">
                        {formatGrams(data.projections.fourWeeks.grams / 4 || 0)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        ≈ {formatMoney((data.projections.fourWeeks.money || 0) / 4)}
                    </p>
                </Card>
                <Card className="border-2 border-border rounded-none shadow-lg p-5 bg-gradient-to-b from-card to-card/60">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        Monthly projection
                    </p>
                    <h3 className="text-3xl font-head font-black mt-2 leading-tight">
                        {formatGrams(data.projections.month.grams || 0)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        ≈ {formatMoney(data.projections.month.money || 0)}
                    </p>
                </Card>
            </div>

            {/* Projections + history */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="border-2 border-border rounded-none shadow-md p-6 bg-background/80 lg:col-span-2">
                    <div className="flex items-center gap-3 mb-4">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        <div>
                            <p className="font-head font-bold text-xl text-foreground">Projections</p>
                            <p className="text-sm text-muted-foreground">
                                If current habits continue
                            </p>
                        </div>
                    </div>
                    {data.projections.hasEnoughHistory ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="border border-border p-4 rounded-none bg-muted/5">
                                <p className="text-xs uppercase font-bold text-muted-foreground">
                                    Next 4 weeks
                                </p>
                                <p className="text-2xl font-head font-black mt-2">
                                    {formatGrams(data.projections.fourWeeks.grams)}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    ≈ {formatMoney(data.projections.fourWeeks.money)}
                                </p>
                            </div>
                            <div className="border border-border p-4 rounded-none bg-muted/5">
                                <p className="text-xs uppercase font-bold text-muted-foreground">
                                    Next month
                                </p>
                                <p className="text-2xl font-head font-black mt-2">
                                    {formatGrams(data.projections.month.grams)}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    ≈ {formatMoney(data.projections.month.money)}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            We need at least 2 weeks of waste history to build projections. Keep logging!
                        </p>
                    )}
                </Card>

                <Card className="border-2 border-border rounded-none shadow-md p-6 bg-background/80">
                    <p className="text-xs uppercase font-bold text-muted-foreground mb-4">
                        Past 4 weeks
                    </p>
                    <div className="space-y-3">
                        {data.weeklyHistory.map((week) => (
                            <div key={week.label}>
                                <div className="flex justify-between text-sm font-bold">
                                    <span>{week.label}</span>
                                    <span>{formatGrams(week.grams)}</span>
                                </div>
                                <div className="w-full bg-muted/40 h-2 border border-border rounded-none">
                                    <div
                                        className="h-2 bg-primary"
                                        style={{
                                            width: `${Math.min(
                                                100,
                                                (week.grams / (data.community.communityWeeklyGrams * 1.5)) * 100
                                            )}%`,
                                        }}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    ≈ {formatMoney(week.money)} lost
                                </p>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Community + insights */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="border-2 border-border rounded-none shadow-md p-6 bg-background/80 lg:col-span-2">
                    <div className="flex items-center gap-3 mb-4">
                        <Activity className="w-5 h-5 text-primary" />
                        <div>
                            <p className="font-head font-bold text-xl text-foreground">
                                Community comparison
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Weekly waste vs Sustainabite community average
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-border p-4 rounded-none">
                            <p className="text-xs uppercase font-bold text-muted-foreground">You</p>
                            <p className="text-2xl font-head font-black mt-1">
                                {formatGrams(data.community.userWeeklyGrams)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                ≈ {formatMoney(data.community.userWeeklyMoney)}
                            </p>
                        </div>
                        <div className="border border-border p-4 rounded-none">
                            <p className="text-xs uppercase font-bold text-muted-foreground">
                                Community average
                            </p>
                            <p className="text-2xl font-head font-black mt-1">
                                {formatGrams(data.community.communityWeeklyGrams)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                ≈ {formatMoney(data.community.communityWeeklyMoney)}
                            </p>
                        </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-4">
                        {data.community.comparisonText}
                    </p>
                </Card>

                <Card className="border-2 border-border rounded-none shadow-md p-6 bg-background/80">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <p className="text-xs uppercase font-bold text-muted-foreground">
                                Insights & Suggestions
                            </p>
                            <h3 className="font-head font-bold text-xl text-foreground mt-1">
                                AI guidance
                            </h3>
                        </div>
                        <Badge className="rounded-none bg-primary text-primary-foreground border-border">
                            AI Powered
                        </Badge>
                    </div>
                    {data.insights ? (
                        <div className="space-y-4">
                            <p className="text-sm text-foreground">{data.insights.summary}</p>
                            <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                                {data.insights.suggestions.map((tip, index) => (
                                    <li key={index}>{tip}</li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            We couldn’t load AI insights right now. Try recalculating in a moment.
                        </p>
                    )}
                </Card>
            </div>
        </div>
    );
}

