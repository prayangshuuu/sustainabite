// src/app/analysis/page.tsx
"use client";

import { useState, useTransition, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { Footer } from '@/components/layout/Footer';
import { analyzeConsumptionPatterns } from '@/app/actions/analysis-actions';
import { Bot, BarChart2, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';
import { getSystemSettings } from '@/app/actions/admin-actions';
import { User } from '@prisma/client';

interface AnalysisResult {
    weeklyTrends?: Array<{ day: string; category: string; insight: string; }>;
    wastePrediction?: Array<{ item: string; expiryDate: string; riskScore: number; reason: string; }>;
    imbalanceFlags?: Array<{ type: string; severity: string; message: string; }>;
    heatmapData?: Array<{ day: string; category: string; value: number; }>;
    overallSummary: string;
}

interface AnalysisPageProps {
    user: User;
    settings: { enableConsumptionAnalyzer: boolean };
}

const LoadingState = () => (
    <div className="text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
        <Bot className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
        <h3 className="font-head font-bold text-2xl text-foreground">CRUNCHING NUMBERS...</h3>
        <p className="text-muted-foreground mt-2">Our AI is analyzing your consumption patterns and predicting waste.</p>
    </div>
);

// This is a client component because it manages state for the analysis results.
// A server component wrapper would fetch the initial user/settings data.
export default function AnalysisPageClient({ user, settings }: AnalysisPageProps) {
    const [isPending, startTransition] = useTransition();
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

    const handleAnalyze = () => {
        if (!settings.enableConsumptionAnalyzer) {
            toast.error("Feature Disabled", { description: "Consumption Analyzer is currently disabled by the administrator." });
            return;
        }
        startTransition(async () => {
            try {
                const result = await analyzeConsumptionPatterns();
                setAnalysis(result);
                toast.success("Analysis Complete!", { description: "Insights into your consumption patterns are ready." });
            } catch (error: any) {
                toast.error("Analysis Failed", { description: error.message || "Could not generate analysis." });
            }
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={user.fullName} />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="Consumption Analyzer"
                    subtitle="AI-powered insights into your food consumption patterns and waste prediction."
                />

                {analysis === null && !isPending && (
                    <div className="text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
                        <BarChart2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-bold text-xl text-foreground">Unlock Your Food Insights</h3>
                        <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                            Analyze your consumption history to identify trends, predict potential waste, and get personalized recommendations.
                        </p>
                        <Button onClick={handleAnalyze} size="lg" className="mt-6 border-2 border-border rounded-none font-bold shadow-md" disabled={!settings.enableConsumptionAnalyzer}>
                            {settings.enableConsumptionAnalyzer ? "Analyze My Patterns" : "Feature Disabled"}
                        </Button>
                    </div>
                )}

                {isPending && <LoadingState />}

                {analysis && !isPending && (
                    <div className="space-y-8">
                        <Card className="border-2 border-border shadow-xl rounded-none bg-card p-6">
                            <h3 className="font-head font-bold text-2xl text-foreground mb-4 flex items-center gap-2"><Lightbulb className="w-6 h-6 text-primary" /> Overall Summary</h3>
                            <p className="text-muted-foreground">{analysis.overallSummary}</p>
                        </Card>

                        {analysis.weeklyTrends && (
                            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-6">
                                <h3 className="font-head font-bold text-2xl text-foreground mb-4 flex items-center gap-2"><TrendingUp className="w-6 h-6 text-primary" /> Weekly Trends</h3>
                                <div className="space-y-4">
                                    {analysis.weeklyTrends.map((trend, index) => (
                                        <div key={index} className="border-l-4 border-primary pl-4">
                                            <p className="font-bold text-foreground">{trend.category} ({trend.day})</p>
                                            <p className="text-muted-foreground text-sm">{trend.insight}</p>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}

                        {analysis.imbalanceFlags && (
                            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-6">
                                <h3 className="font-head font-bold text-2xl text-foreground mb-4 flex items-center gap-2"><AlertTriangle className="w-6 h-6 text-yellow-500" /> Imbalance Flags</h3>
                                <div className="space-y-4">
                                    {analysis.imbalanceFlags.map((flag, index) => (
                                        <div key={index} className="border-l-4 border-yellow-500 pl-4">
                                            <p className="font-bold text-foreground">{flag.type.replace('_', ' ')} ({flag.severity})</p>
                                            <p className="text-muted-foreground text-sm">{flag.message}</p>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}

                        {analysis.wastePrediction && (
                            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-6">
                                <h3 className="font-head font-bold text-2xl text-foreground mb-4 flex items-center gap-2"><AlertTriangle className="w-6 h-6 text-destructive" /> Waste Prediction</h3>
                                <div className="space-y-4">
                                    {analysis.wastePrediction.map((prediction, index) => (
                                        <div key={index} className="border-l-4 border-destructive pl-4">
                                            <p className="font-bold text-foreground">{prediction.item} (Expires: {prediction.expiryDate})</p>
                                            <p className="text-muted-foreground text-sm">{prediction.reason}</p>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}

                        <div className="text-center">
                            <Button onClick={handleAnalyze} size="lg" variant="secondary" className="border-2 border-border rounded-none font-bold shadow-md">
                                Re-Analyze Patterns
                            </Button>
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}