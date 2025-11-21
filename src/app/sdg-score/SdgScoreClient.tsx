"use client";

import { useState, useTransition } from "react";
import { SdgScoreData, recalcSdgScoreData } from "@/app/actions/sdg-score-actions";
import { Card } from "@/components/retroui/Card";
import { Button } from "@/components/retroui/Button";
import { Badge } from "@/components/retroui/Badge";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
    initialData: SdgScoreData;
}

export default function SdgScoreClient({ initialData }: Props) {
    const [data, setData] = useState(initialData);
    const [isPending, startTransition] = useTransition();

    const handleRefresh = () => {
        startTransition(async () => {
            try {
                const refreshed = await recalcSdgScoreData();
                setData(refreshed);
            } catch (error: any) {
                toast.error("Unable to refresh SDG score", {
                    description: error?.message || "Please try again later.",
                });
            }
        });
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between bg-muted/20 border border-border p-4">
                <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold">
                        Personal SDG Score
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Based on your waste reduction and nutrition habits over the last week.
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
                        "Recalculate Now"
                    )}
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-2 border-border rounded-none shadow-lg p-6 bg-background/80 flex flex-col items-center justify-center">
                    <p className="text-xs uppercase font-bold tracking-wide text-muted-foreground">
                        Overall score
                    </p>
                    <p className="text-5xl font-head font-black mt-4">
                        {data.thisWeek.personal}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                        {data.deltas.personal >= 0 ? "+" : ""}
                        {data.deltas.personal} vs last week
                    </p>
                </Card>
                <Card className="border-2 border-border rounded-none shadow-lg p-6 bg-background/80">
                    <p className="text-xs uppercase font-bold tracking-wide text-muted-foreground">
                        Waste reduction
                    </p>
                    <p className="text-3xl font-head font-black mt-2">{data.thisWeek.waste}</p>
                    <Badge className="rounded-none mt-3">
                        {data.deltas.waste >= 0 ? "Improved" : "Needs attention"} ({data.deltas.waste >= 0 ? "+" : ""}
                        {data.deltas.waste})
                    </Badge>
                </Card>
                <Card className="border-2 border-border rounded-none shadow-lg p-6 bg-background/80">
                    <p className="text-xs uppercase font-bold tracking-wide text-muted-foreground">
                        Nutrition
                    </p>
                    <p className="text-3xl font-head font-black mt-2">{data.thisWeek.nutrition}</p>
                    <Badge className="rounded-none mt-3">
                        {data.deltas.nutrition >= 0 ? "Improved" : "Needs attention"} (
                        {data.deltas.nutrition >= 0 ? "+" : ""}
                        {data.deltas.nutrition})
                    </Badge>
                </Card>
            </div>

            <Card className="border-2 border-border rounded-none shadow-md p-6 bg-card/80">
                <p className="text-xs uppercase font-bold text-muted-foreground mb-2">
                    This week’s insights
                </p>
                {data.insights ? (
                    <p className="text-sm text-foreground whitespace-pre-wrap">{data.insights}</p>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        We couldn’t load AI insights right now. Try recalculating in a moment.
                    </p>
                )}
            </Card>

            <Card className="border-2 border-border rounded-none shadow-md p-6 bg-card/80">
                <p className="text-xs uppercase font-bold text-muted-foreground mb-2">
                    Actionable next steps
                </p>
                {data.nextSteps ? (
                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                        {data.nextSteps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Add more meal and inventory logs to unlock personalized suggestions.
                    </p>
                )}
            </Card>
        </div>
    );
}

