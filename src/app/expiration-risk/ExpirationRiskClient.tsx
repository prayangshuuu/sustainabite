"use client";

import { useMemo, useState, useTransition } from "react";
import { ExpirationRiskResult, ExpirationRiskItem, getExpirationRiskData } from "@/app/actions/expiration-risk-actions";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";

const filters = ["All", "High", "Medium", "Low"] as const;

const riskColors: Record<string, string> = {
    Critical: "bg-destructive text-destructive-foreground",
    High: "bg-amber-500 text-amber-950",
    Medium: "bg-blue-500 text-white",
    Low: "bg-muted text-muted-foreground",
};

interface Props {
    initialData: ExpirationRiskResult;
}

export default function ExpirationRiskClient({ initialData }: Props) {
    const [data, setData] = useState(initialData);
    const [filter, setFilter] = useState<(typeof filters)[number]>("All");
    const [isPending, startTransition] = useTransition();

    const filteredItems = useMemo(() => {
        if (filter === "All") return data.items;
        if (filter === "High") return data.items.filter((item) => item.riskLevel === "High" || item.riskLevel === "Critical");
        if (filter === "Medium") return data.items.filter((item) => item.riskLevel === "Medium");
        return data.items.filter((item) => item.riskLevel === "Low");
    }, [data.items, filter]);

    const handleRefresh = () => {
        startTransition(async () => {
            try {
                const refreshed = await getExpirationRiskData();
                setData(refreshed);
            } catch (error: any) {
                toast.error("Unable to refresh risk predictions", {
                    description: error?.message || "Please try again later.",
                });
            }
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between bg-gradient-to-r from-background via-muted/40 to-background border border-border p-4 shadow-sm">
                {data.highRiskCount > 0 ? (
                    <p className="text-sm text-destructive font-semibold flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        You have {data.highRiskCount} item(s) at high or critical risk. Try to use them today.
                    </p>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Good news! You have no high-risk items right now.
                    </p>
                )}
                <Button
                    onClick={handleRefresh}
                    disabled={isPending}
                    className="rounded-none border-2 border-border font-bold flex items-center gap-2 w-full lg:w-auto justify-center"
                >
                    {isPending ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" /> Refreshing…
                        </>
                    ) : (
                        "Recalculate Now"
                    )}
                </Button>
            </div>

            <Card className="border-2 border-border rounded-none shadow-lg bg-card/80">
                <div className="p-4 flex flex-wrap gap-2">
                    {filters.map((option) => (
                        <Button
                            key={option}
                            variant={option === filter ? "default" : "outline"}
                            size="sm"
                            className="rounded-none border border-border"
                            onClick={() => setFilter(option)}
                        >
                            {option}
                        </Button>
                    ))}
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm border-t border-border">
                        <thead className="bg-muted/40 text-muted-foreground uppercase text-xs">
                            <tr>
                                <th className="py-3 px-4 text-left">Item</th>
                                <th className="py-3 px-4 text-left">Category</th>
                                <th className="py-3 px-4 text-left">Expiry</th>
                                <th className="py-3 px-4 text-left">Days left</th>
                                <th className="py-3 px-4 text-left">Risk</th>
                                <th className="py-3 px-4 text-left">Suggestion</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.map((item) => (
                                <tr key={item.id} className="border-t border-border/60">
                                    <td className="py-3 px-4 font-semibold">{item.name}</td>
                                    <td className="py-3 px-4">{item.category}</td>
                                    <td className="py-3 px-4">
                                        {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : "—"}
                                    </td>
                                    <td className="py-3 px-4">
                                        {item.daysLeft === null
                                            ? "Unknown"
                                            : item.daysLeft < 0
                                            ? `Expired ${Math.abs(item.daysLeft)} day(s) ago`
                                            : `${item.daysLeft} day(s)`}
                                    </td>
                                    <td className="py-3 px-4">
                                        <span
                                            className={`text-xs font-bold tracking-wide px-3 py-1 rounded-none border border-border ${riskColors[item.riskLevel]}`}
                                        >
                                            {item.riskLevel}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-muted-foreground">{item.suggestion}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {data.tips && (
                <Card className="border-2 border-border rounded-none p-4 bg-muted/10 shadow-md">
                    <h3 className="font-head text-xl font-bold mb-2">AI Suggestions</h3>
                    <p className="text-sm text-foreground whitespace-pre-wrap">{data.tips}</p>
                </Card>
            )}
        </div>
    );
}

