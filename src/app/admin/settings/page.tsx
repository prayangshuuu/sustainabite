// src/app/admin/settings/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { Toggle } from '@/components/retroui/Toggle';
import { getSystemSettings, updateSystemSettings } from '@/app/actions/admin-actions';

export default async function AdminSettingsPage() {
    const settings = await getSystemSettings();
    const analyzerConfig = settings.analyzerConfig as any || {};

    return (
        <div>
            <PageHeader
                title="System Settings"
                subtitle="Configure global features and application behavior."
            />
            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-8 max-w-2xl mx-auto">
                <form action={updateSystemSettings} className="space-y-6">
                    <div className="flex items-center justify-between p-4 border-2 border-border rounded-none bg-background">
                        <div>
                            <h3 className="font-bold text-lg">Enable Optional OCR Items</h3>
                            <p className="text-muted-foreground text-sm">Show low-confidence items in a separate 'Optional' section for user review.</p>
                        </div>
                        <Toggle 
                            name="enableOptionalOcrItems"
                            defaultChecked={settings.enableOptionalOcrItems} 
                        />
                    </div>
                    <div className="flex items-center justify-between p-4 border-2 border-border rounded-none bg-background">
                        <div>
                            <h3 className="font-bold text-lg">Enable Consumption Analyzer</h3>
                            <p className="text-muted-foreground text-sm">Activate AI-powered consumption pattern analysis and waste prediction.</p>
                        </div>
                        <Toggle 
                            name="enableConsumptionAnalyzer"
                            defaultChecked={settings.enableConsumptionAnalyzer} 
                        />
                    </div>
                    <div className="p-4 border-2 border-border rounded-none bg-background space-y-4">
                        <h3 className="font-bold text-lg">Analyzer Features</h3>
                        <div className="flex items-center justify-between">
                            <label htmlFor="weeklyTrends" className="text-sm font-bold text-muted-foreground">Weekly Trends</label>
                            <Toggle name="analyzerConfig.weeklyTrends" defaultChecked={analyzerConfig.weeklyTrends} />
                        </div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="wastePrediction" className="text-sm font-bold text-muted-foreground">Waste Prediction</label>
                            <Toggle name="analyzerConfig.wastePrediction" defaultChecked={analyzerConfig.wastePrediction} />
                        </div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="imbalanceFlags" className="text-sm font-bold text-muted-foreground">Imbalance Flags</label>
                            <Toggle name="analyzerConfig.imbalanceFlags" defaultChecked={analyzerConfig.imbalanceFlags} />
                        </div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="heatmap" className="text-sm font-bold text-muted-foreground">Heatmap Data</label>
                            <Toggle name="analyzerConfig.heatmap" defaultChecked={analyzerConfig.heatmap} />
                        </div>
                    </div>
                    <div className="p-4 border-2 border-border rounded-none bg-background space-y-4">
                        <h3 className="font-bold text-lg">Adaptive Thresholds</h3>
                        <p className="text-muted-foreground text-sm">
                            Tune how the AI flags over/under consumption and waste windows.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <label className="flex flex-col gap-1 text-sm font-bold text-muted-foreground uppercase tracking-wide">
                                Over-Consumption Multiplier
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0.5"
                                    name="analyzerConfig.overConsumptionMultiplier"
                                    defaultValue={analyzerConfig.overConsumptionMultiplier ?? 1.3}
                                    className="border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold"
                                />
                            </label>
                            <label className="flex flex-col gap-1 text-sm font-bold text-muted-foreground uppercase tracking-wide">
                                Under-Consumption Multiplier
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0.1"
                                    name="analyzerConfig.underConsumptionMultiplier"
                                    defaultValue={analyzerConfig.underConsumptionMultiplier ?? 0.5}
                                    className="border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold"
                                />
                            </label>
                            <label className="flex flex-col gap-1 text-sm font-bold text-muted-foreground uppercase tracking-wide">
                                Imbalance Threshold (% of Avg)
                                <input
                                    type="number"
                                    step="0.05"
                                    min="0.1"
                                    max="1"
                                    name="analyzerConfig.imbalanceThreshold"
                                    defaultValue={analyzerConfig.imbalanceThreshold ?? 0.35}
                                    className="border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold"
                                />
                            </label>
                            <label className="flex flex-col gap-1 text-sm font-bold text-muted-foreground uppercase tracking-wide">
                                Waste Window Start (days)
                                <input
                                    type="number"
                                    min="1"
                                    name="analyzerConfig.wasteWindowStartDays"
                                    defaultValue={analyzerConfig.wasteWindowStartDays ?? 3}
                                    className="border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold"
                                />
                            </label>
                            <label className="flex flex-col gap-1 text-sm font-bold text-muted-foreground uppercase tracking-wide">
                                Waste Window End (days)
                                <input
                                    type="number"
                                    min="2"
                                    name="analyzerConfig.wasteWindowEndDays"
                                    defaultValue={analyzerConfig.wasteWindowEndDays ?? 7}
                                    className="border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold"
                                />
                            </label>
                        </div>
                    </div>
                    <div className="flex justify-end pt-6 border-t-2 border-border/20">
                        <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md">
                            Save Settings
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}