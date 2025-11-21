// src/app/admin/settings/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { Toggle } from '@/components/retroui/Toggle';
import { getSystemSettings, updateSystemSettings } from '@/app/actions/admin-actions';

export default async function AdminSettingsPage() {
    const settings = await getSystemSettings();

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