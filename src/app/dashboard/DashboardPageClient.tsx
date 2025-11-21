// src/app/dashboard/DashboardPageClient.tsx
"use client";

import Link from "next/link";
import { useState, useEffect, useTransition, useRef } from "react";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import {
    Plus,
    Upload,
    Utensils,
    ArrowRight,
    BarChart,
    List,
    Zap,
    Share2,
    MapPin,
    Key,
    Navigation,
    CheckCircle,
    Clock,
    XCircle,
    Camera,
    Loader,
    ChefHat,
    Bot,
    Scale,
    Salad,
    AlertTriangle,
    Globe2,
    Apple,
} from "lucide-react";
import { logConsumption, addToInventory } from "@/app/actions/dashboard-actions";
import { confirmReception, releaseClaimByUser } from "@/app/actions/share-actions";
import { addMultipleToInventory } from "@/app/actions/ocr-actions";
import { DonateModal } from "@/components/share/DonateModal";
import { User, InventoryItem, ConsumptionLog, Resource, CommunityPost } from "@prisma/client";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { addDays } from "date-fns";
import { useOCRProcessor, ParsedLine } from "@/components/inventory/OCRProcessor";
import type { ConsumptionAnalysis } from "@/app/actions/dashboard-actions";

const LocationMap = dynamic(
    () => import("@/components/share/LocationMap").then((mod) => mod.LocationMap),
    {
    ssr: false,
        loading: () => (
            <div className="h-full w-full bg-muted/20 flex items-center justify-center">
                <p>Loading map...</p>
            </div>
        ),
    }
);

const StatCard = ({
                      title,
                      value,
                      icon,
                      href,
                  }: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    href: string;
}) => (
    <Link href={href} className="block group">
        <Card className="border-2 border-border shadow-lg rounded-none bg-card p-6 flex flex-col justify-between h-full transition-all group-hover:-translate-y-1 group-hover:shadow-xl">
            <div className="flex justify-between items-start">
                <p className="text-sm font-bold uppercase text-muted-foreground">{title}</p>
                <div className="w-10 h-10 bg-primary border-2 border-border flex items-center justify-center flex-shrink-0 transition-transform group-hover:rotate-6">
                    {icon}
                </div>
            </div>
            <p className="text-5xl font-head font-bold text-foreground mt-4">{value}</p>
        </Card>
    </Link>
);

const useCountdown = (expiryDate: Date) => {
    const [timeLeft, setTimeLeft] = useState("");
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const distance = expiryDate.getTime() - now.getTime();
            if (distance < 0) {
                setTimeLeft("EXPIRED");
                clearInterval(interval);
                return;
            }
            const hours = Math.floor(
                (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
            );
            const minutes = Math.floor(
                (distance % (1000 * 60 * 60)) / (1000 * 60)
            );
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            setTimeLeft(
                `${hours.toString().padStart(2, "0")}:${minutes
                    .toString()
                    .padStart(2, "0")}:${seconds
                    .toString()
                    .padStart(2, "0")}`
            );
        }, 1000);
        return () => clearInterval(interval);
    }, [expiryDate]);
    return timeLeft;
};

const intensityToColor = (intensity: number) => {
    const clamped = Math.max(0, Math.min(1, intensity));
    const alpha = 0.25 + clamped * 0.65;
    return `rgba(34, 197, 94, ${alpha})`;
};

interface DashboardClientProps {
    user: User;
    stats: any;
    inventory: InventoryItem[];
    logs: ConsumptionLog[];
    resources: Resource[];
    activeClaim: CommunityPost | null;
    categories: string[];
    analysis?: ConsumptionAnalysis | null;
    enableConsumptionAnalyzer?: boolean;
    sdgSummary?: { personalScore: number | null } | null;
    nutrientSummary?: { gaps: string[] } | null;
}

export default function DashboardPageClient({
    user,
    stats,
    inventory,
    logs,
    resources,
    activeClaim,
    categories,
    analysis,
    enableConsumptionAnalyzer,
    sdgSummary,
    nutrientSummary,
}: DashboardClientProps) {
    const [itemToDonate, setItemToDonate] = useState<InventoryItem | null>(null);
    const [isPending, startTransition] = useTransition();
    const { isProcessing, progress, processImage } = useOCRProcessor();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [detectedItems, setDetectedItems] = useState<(ParsedLine & { isSelected?: boolean })[]>(
        []
    );
    const [quickAddCategory, setQuickAddCategory] = useState("Other");

    const analyzerEnabled = enableConsumptionAnalyzer ?? true;
    const analyzerData = analyzerEnabled ? analysis : null;

    const weeklyHighlight =
        analyzerData?.weeklyHighlights?.[0] || "Gathering enough history for insights...";
    const overCategories = analyzerData?.overConsumptionCategories ?? [];
    const underCategories = analyzerData?.underConsumptionCategories ?? [];
    const imbalanceText = analyzerData?.imbalanceAlerts?.length
        ? analyzerData.imbalanceAlerts.join(" • ")
        : "No imbalance flagged.";
    const wasteRisks = analyzerData?.wasteRiskItems ?? [];
    const predictedWasteText = wasteRisks.length
        ? `${wasteRisks.length} item${wasteRisks.length > 1 ? "s" : ""} at risk`
        : "No risk items in the next 3-7 days.";
    const heatmapRows = analyzerData?.heatmap ?? [];
    const heatmapCategories =
        analyzerData?.heatmap?.[0]?.intensities.map((cell) => cell.category) ?? [];
    const topTrendEntries = analyzerData
        ? Object.entries(analyzerData.weeklyCategoryTrends)
            .map(([category, values]) => ({
                category,
                values,
                total: values.reduce((sum, v) => sum + v, 0),
            }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 3)
        : [];

    const expiryDate = activeClaim
        ? new Date(new Date(activeClaim.updatedAt).getTime() + 6 * 60 * 60 * 1000)
        : new Date();
    const timeLeft = useCountdown(expiryDate);

    const handleAction = (
        action: (id: string) => Promise<any>,
        id: string,
        successToast: any,
        errorToast: any
    ) => {
        startTransition(async () => {
            const result = await action(id);
            if (result.success) {
                toast.success(successToast.title, {
                    description: successToast.description,
                });
            } else {
                toast.error(errorToast.title, {
                    description: result.error || errorToast.description,
                });
            }
        });
    };

    const handleFileScan = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setDetectedItems([]);
        toast.info("Scanning receipt...", { description: "This may take a moment." });
        const results = await processImage(file);
        if (results.length > 0) {
            setDetectedItems(results.map((item) => ({ ...item, isSelected: true })));
            toast.success("Scan Complete!", {
                description: `${results.length} items detected for review.`,
            });
        } else {
            toast.error("Scan Failed", {
                description: "Could not detect any known items.",
            });
        }
    };

    const handleSaveScannedItems = () => {
        startTransition(async () => {
            const itemsToSave = detectedItems
                .filter((item) => item.isSelected)
                .map((item) => ({
                    name: item.matchedName || item.name,
                    category: item.matchedCategory || "Other",
                    quantity: Number(item.quantity),
                    expiryDate: item.expiryDate || addDays(new Date(), item.matchedExpiryDays || 7),
                    unit: item.unit || "pcs",
                }));

            if (itemsToSave.length === 0) {
                toast.error("No items selected");
                return;
            }
            await addMultipleToInventory(itemsToSave);
            toast.success("Inventory Updated!", {
                description: `${itemsToSave.length} items have been added.`,
            });
            setDetectedItems([]);
        });
    };

    const isOther = quickAddCategory === "Other";

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            {itemToDonate && (
                <DonateModal item={itemToDonate} onClose={() => setItemToDonate(null)} />
            )}
            <UserNavbar userName={user.fullName} />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title={`Welcome, ${user.fullName.split(" ")[0]}!`}
                    subtitle="This is your command center for fighting food waste."
                />

                {activeClaim && (
                    <div className="mb-12">
                        <div className="flex justify-between items-end border-b-2 border-border pb-4 mb-6">
                            <h2 className="text-2xl font-head font-black uppercase tracking-tight text-foreground flex items-center gap-3">
                                <Clock className="w-7 h-7 text-foreground" />
                                Ongoing Claim
                            </h2>
                            <Badge className="bg-destructive text-destructive-foreground border-2 border-border rounded-none px-3 py-1 text-sm font-bold shadow-sm">
                                Expires in: {timeLeft}
                            </Badge>
                        </div>
                        <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0 overflow-hidden">
                            <div className="grid grid-cols-1 lg:grid-cols-2">
                                <div className="p-6 space-y-4">
                                    <h3 className="font-head font-bold text-2xl text-foreground">
                                        {activeClaim.title}
                                    </h3>
                                    <div>
                                        <h4 className="font-bold text-sm uppercase flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-primary" /> Pickup
                                            Location
                                        </h4>
                                        <p className="text-muted-foreground">
                                            {activeClaim.addressText}
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm uppercase flex items-center gap-2">
                                            <Key className="w-4 h-4 text-primary" /> Secret Pickup
                                            Note
                                        </h4>
                                        <p className="text-muted-foreground bg-muted/20 border-2 border-dashed border-muted p-4 rounded-none">
                                            {activeClaim.pickupNote}
                                        </p>
                                    </div>
                                    <div className="pt-4 space-y-3">
                                        <div className="grid grid-cols-2 gap-4">
                                            <Link
                                                href={`https://www.google.com/maps/dir/?api=1&destination=${activeClaim.latitude},${activeClaim.longitude}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block"
                                            >
                                                <Button className="w-full h-14 border-2 border-border rounded-none font-bold shadow-md">
                                                    <Navigation className="w-4 h-4 mr-2" /> Google
                                                    Maps
                                                </Button>
                                            </Link>
                                            <Link
                                                href={`http://maps.apple.com/?daddr=${activeClaim.latitude},${activeClaim.longitude}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block"
                                            >
                                                <Button
                                                    variant="secondary"
                                                    className="w-full h-14 border-2 border-border rounded-none font-bold shadow-md"
                                                >
                                                    <Navigation className="w-4 h-4 mr-2" /> Apple
                                                    Maps
                                                </Button>
                                            </Link>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <Button
                                                onClick={() =>
                                                    handleAction(
                                                        releaseClaimByUser,
                                                        activeClaim.id,
                                                        {
                                                            title: "Claim Released",
                                                            description:
                                                                "The item is now available for others.",
                                                        },
                                                        {
                                                            title: "Failed to Release",
                                                            description:
                                                                "Could not release the claim.",
                                                        }
                                                    )
                                                }
                                                disabled={isPending}
                                                variant="outline"
                                                className="w-full h-14 border-2 border-destructive text-destructive rounded-none font-bold shadow-lg text-lg hover:bg-destructive hover:text-destructive-foreground"
                                            >
                                                <XCircle className="w-5 h-5 mr-2" />
                                                Release
                                            </Button>
                                            <Button
                                                onClick={() =>
                                                    handleAction(
                                                        confirmReception,
                                                        activeClaim.id,
                                                        {
                                                            title: "Item Received!",
                                                            description:
                                                                "The item has been added to your inventory.",
                                                        },
                                                        {
                                                            title: "Failed to Confirm",
                                                            description:
                                                                "Could not confirm reception.",
                                                        }
                                                    )
                                                }
                                                disabled={isPending}
                                                className="w-full h-14 border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-lg text-lg"
                                            >
                                                <CheckCircle className="w-5 h-5 mr-2" />
                                                Received
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                                <div className="min-h-[250px] lg:min-h-0">
                                    <LocationMap
                                        lat={activeClaim.latitude}
                                        lng={activeClaim.longitude}
                                        popupText={activeClaim.title}
                                    />
                                </div>
                            </div>
                        </Card>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <StatCard
                        title="Items in Inventory"
                        value={stats?.inventoryCount || 0}
                        icon={<List className="w-5 h-5 text-primary-foreground" />}
                        href="/inventory"
                    />
                    <StatCard
                        title="Expiring Soon"
                        value={stats?.expiringSoonCount || 0}
                        icon={<Zap className="w-5 h-5 text-primary-foreground" />}
                        href="/inventory?filter=expiring"
                    />
                    <StatCard
                        title="Items Consumed"
                        value={stats?.consumedCount || 0}
                        icon={<BarChart className="w-5 h-5 text-primary-foreground" />}
                        href="/logs"
                    />
                    <StatCard
                        title="Money Saved"
                        value={`$${stats?.moneySaved.toFixed(2) || "0.00"}`}
                        icon={<BarChart className="w-5 h-5 text-primary-foreground" />}
                        href="/logs"
                    />
                </div>

                <div className="space-y-6">
                    {/* My Inventory */}
                    <div className="flex justify-between items-end border-b-2 border-border pb-4">
                        <h2 className="text-2xl font-head font-black uppercase tracking-tight text-foreground">
                            My Inventory
                        </h2>
                            <Badge className="bg-primary text-primary-foreground border-2 border-border rounded-none px-3 py-1 text-sm font-bold shadow-sm">
                                {inventory.length} Items
                            </Badge>
                        </div>

                    {/* Quick Add Item */}
                        <Card className="border-2 border-border p-6 bg-card rounded-none shadow-md">
                            <h4 className="font-bold mb-4 flex items-center gap-2 uppercase tracking-wide text-sm text-foreground">
                            <Plus className="w-4 h-4" /> Quick Add Item
                            </h4>
                            <form action={addToInventory} className="grid grid-cols-12 gap-3">
                            <input
                                name="name"
                                placeholder="Item Name"
                                required
                                className="col-span-12 md:col-span-3 border-2 border-border px-3 py-2 rounded-none bg-background focus:outline-none focus:ring-2 focus:ring-primary text-foreground font-bold"
                            />
                            <select
                                name="category"
                                required
                                className={`col-span-6 ${
                                    isOther ? "md:col-span-2" : "md:col-span-3"
                                } border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold`}
                                value={quickAddCategory}
                                onChange={(e) => setQuickAddCategory(e.target.value)}
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                                    <option value="Other">Other</option>
                                </select>
                            {isOther && (
                                <input
                                    name="customCategory"
                                    placeholder="Custom Category"
                                    required
                                    className={`col-span-6 ${
                                        isOther ? "md:col-span-2" : "md:col-span-3"
                                    } border-2 border-yellow-500 px-3 py-2 rounded-none bg-background focus:outline-none focus:ring-2 focus:ring-primary text-foreground font-bold`}
                                />
                            )}
                            <input
                                name="quantity"
                                type="number"
                                placeholder="Qty"
                                required
                                className="col-span-6 md:col-span-1 border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold"
                                defaultValue={1}
                            />
                            <select
                                name="unit"
                                className={`col-span-6 ${
                                    isOther ? "md:col-span-1" : "md:col-span-2"
                                } border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold`}
                            >
                                    <option value="pcs">pcs</option>
                                    <option value="kg">kg</option>
                                    <option value="g">g</option>
                                    <option value="L">L</option>
                                    <option value="ml">ml</option>
                                </select>
                            <input
                                name="expiry"
                                type="number"
                                placeholder="Days"
                                required
                                className="col-span-6 md:col-span-1 border-2 border-border px-3 py-2 rounded-none bg-background text-foreground font-bold"
                                defaultValue={7}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                className="col-span-6 md:col-span-1 border-2 border-border"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Camera className="w-5 h-5" />
                            </Button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileScan}
                                className="hidden"
                                accept="image/*"
                            />
                            <Button
                                type="submit"
                                className="col-span-6 md:col-span-1 bg-foreground text-background border-2 border-border rounded-none font-bold hover:bg-primary hover:text-primary-foreground transition-colors uppercase tracking-wider shadow-sm"
                            >
                                    ADD
                                </Button>
                            </form>
                        {isProcessing && (
                            <div className="w-full bg-muted/20 border-2 border-border mt-3">
                                <div
                                    className="bg-primary h-2"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                        )}
                    </Card>

                    {/* AI Consumption Pattern Analyzer – SAME WIDTH AS QUICK ADD */}
                    <Card className="w-full border-2 border-border p-6 bg-card rounded-none shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-head font-black uppercase text-lg text-foreground flex items-center gap-2">
                                <BarChart className="w-5 h-5" />
                                AI Consumption Pattern Analyzer
                            </h3>
                            <Badge
                                className={`border border-border rounded-none px-2 py-0.5 text-[10px] font-black tracking-widest ${
                                    analyzerEnabled
                                        ? "bg-secondary text-secondary-foreground"
                                        : "bg-muted text-muted-foreground"
                                }`}
                            >
                                {analyzerEnabled ? "ACTIVE" : "PAUSED"}
                            </Badge>
                        </div>

                        {analyzerEnabled && analyzerData ? (
                            <div className="space-y-4 text-sm text-foreground">
                                <ul className="space-y-3">
                                    <li>
                                        <p className="text-[11px] uppercase font-bold text-muted-foreground tracking-wide">
                                            Weekly Trend
                                        </p>
                                        <p className="font-semibold">{weeklyHighlight}</p>
                                    </li>
                                    <li className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[11px] uppercase font-bold text-muted-foreground tracking-wide">
                                                Over-Consumption
                                            </p>
                                            {overCategories.length ? (
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {overCategories.map((cat) => (
                                                        <Badge
                                                            key={cat}
                                                            className="rounded-none bg-destructive/10 text-destructive border border-destructive/40 text-[11px]"
                                                        >
                                                            {cat}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            ) : (
                                                <Badge className="rounded-none bg-emerald-100 text-emerald-900 border border-border text-[11px] mt-1">
                                                    Balanced
                                                </Badge>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-[11px] uppercase font-bold text-muted-foreground tracking-wide">
                                                Under-Consumption
                                            </p>
                                            {underCategories.length ? (
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {underCategories.map((cat) => (
                                                        <Badge
                                                            key={cat}
                                                            className="rounded-none bg-amber-100 text-amber-900 border border-border text-[11px]"
                                                        >
                                                            {cat}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            ) : (
                                                <Badge className="rounded-none bg-muted text-muted-foreground border border-border text-[11px] mt-1">
                                                    None detected
                                                </Badge>
                                            )}
                                        </div>
                                    </li>
                                    <li>
                                        <p className="text-[11px] uppercase font-bold text-muted-foreground tracking-wide">
                                            Waste Risk (3-7 days)
                                        </p>
                                        <p className="font-semibold">{predictedWasteText}</p>
                                    </li>
                                    <li>
                                        <p className="text-[11px] uppercase font-bold text-muted-foreground tracking-wide">
                                            Alerts
                                        </p>
                                        <p className="font-semibold">{imbalanceText}</p>
                                    </li>
                                </ul>

                                {topTrendEntries.length > 0 && (
                                    <div>
                                        <p className="text-[11px] uppercase font-bold text-muted-foreground tracking-wide mb-2">
                                            Category Sparklines (7d)
                                        </p>
                                        <div className="space-y-2">
                                            {topTrendEntries.map(({ category, values }) => {
                                                const max = Math.max(...values, 1);
                                                return (
                                                    <div key={category}>
                                                        <div className="flex justify-between text-[11px] uppercase font-bold tracking-wide text-muted-foreground">
                                                            <span>{category}</span>
                                                            <span>
                                                                {values.reduce(
                                                                    (sum, v) => sum + v,
                                                                    0
                                                                )}
                                                            </span>
                                                        </div>
                                                        <div className="flex gap-1 mt-1">
                                                            {values.map((value, idx) => (
                                                                <div
                                                                    key={`${category}-${idx}`}
                                                                    className="flex-1 h-6 border border-border bg-muted/20"
                                                                >
                                                                    <div
                                                                        className="h-full bg-primary transition-all"
                                                                        style={{
                                                                            width: "100%",
                                                                            transformOrigin: "bottom",
                                                                            transform: `scaleY(${
                                                                                value / max || 0
                                                                            })`,
                                                                        }}
                                                                    />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {heatmapRows.length > 0 && (
                                    <div>
                                        <p className="text-[11px] uppercase font-bold text-muted-foreground tracking-wide mb-2">
                                            7-Day Heatmap
                                        </p>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-[11px] uppercase font-bold text-muted-foreground border border-border">
                                                <thead className="bg-muted/30">
                                                <tr>
                                                    <th className="px-2 py-1 text-left">Day</th>
                                                    {heatmapCategories.map((category) => (
                                                        <th
                                                            key={category}
                                                            className="px-2 py-1 text-left"
                                                        >
                                                            {category}
                                                        </th>
                                                    ))}
                                                </tr>
                                                </thead>
                                                <tbody>
                                                {heatmapRows.map((row) => (
                                                    <tr
                                                        key={row.day}
                                                        className="border-t border-border"
                                                    >
                                                        <td className="px-2 py-1">
                                                            {row.day}
                                                        </td>
                                                        {row.intensities.map((cell) => (
                                                            <td
                                                                key={`${row.day}-${cell.category}`}
                                                                className="px-1 py-1"
                                                            >
                                                                <div
                                                                    className="h-6 rounded-sm border border-border text-[10px] font-semibold flex items-center justify-center"
                                                                    style={{
                                                                        backgroundColor:
                                                                            intensityToColor(
                                                                                cell.intensity
                                                                            ),
                                                                        color:
                                                                            cell.intensity > 0.6
                                                                                ? "white"
                                                                                : "var(--foreground)",
                                                                    }}
                                                                >
                                                                    {cell.quantity || ""}
                                                                </div>
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                                </tbody>
                                            </table>
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-2">
                                            <span
                                                className="inline-block w-4 h-4 rounded-sm"
                                                style={{
                                                    backgroundColor: intensityToColor(0.15),
                                                    border: "1px solid var(--border)",
                                                }}
                                            />
                                            Low
                                            <span
                                                className="inline-block w-4 h-4 rounded-sm"
                                                style={{
                                                    backgroundColor: intensityToColor(0.6),
                                                    border: "1px solid var(--border)",
                                                }}
                                            />
                                            Medium
                                            <span
                                                className="inline-block w-4 h-4 rounded-sm"
                                                style={{
                                                    backgroundColor: intensityToColor(1),
                                                    border: "1px solid var(--border)",
                                                }}
                                            />
                                            High
                                        </div>
                                    </div>
                                )}

                                {wasteRisks.length > 0 && (
                                    <div aria-live="polite">
                                        <p className="text-[11px] uppercase font-bold text-muted-foreground tracking-wide mb-2">
                                            Action Center
                                        </p>
                                        <div className="space-y-3">
                                            {wasteRisks.map((risk) => {
                                                const inventoryItem = inventory.find(
                                                    (item) => item.id === risk.id
                                                );
                                                return (
                                                    <div
                                                        key={risk.id}
                                                        className="border border-border p-3 rounded-none bg-muted/10"
                                                    >
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div>
                                                                <p className="font-semibold text-foreground">
                                                                    {risk.name}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {risk.reason}
                                                                </p>
                                                            </div>
                                                            <Badge className="rounded-none bg-amber-200 text-amber-900 border border-border">
                                                                {risk.daysToExpiry}d
                                                            </Badge>
                                                        </div>
                                                        <div className="mt-3 flex gap-2 flex-wrap">
                                                            <form action={logConsumption}>
                                                                <input
                                                                    type="hidden"
                                                                    name="itemId"
                                                                    value={risk.id}
                                                                />
                                                                <input
                                                                    type="hidden"
                                                                    name="itemName"
                                                                    value={risk.name}
                                                                />
                                                                <input
                                                                    type="hidden"
                                                                    name="category"
                                                                    value={risk.category}
                                                                />
                                                                <input
                                                                    type="hidden"
                                                                    name="quantity"
                                                                    value="1"
                                                                />
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className="rounded-none border-2 border-border"
                                                                    title="Consume 1 now"
                                                                >
                                                                    Consume
                                                                </Button>
                                                            </form>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="rounded-none border-2 border-border"
                                                                disabled={!inventoryItem}
                                                                onClick={() =>
                                                                    inventoryItem &&
                                                                    setItemToDonate(inventoryItem)
                                                                }
                                                            >
                                                                Share
                                                            </Button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                <p className="text-[10px] text-muted-foreground/80 italic">
                                    Thresholds: Over ≥{" "}
                                    {analyzerData.config.overConsumptionMultiplier.toFixed(2)}
                                    x avg · Under ≤{" "}
                                    {analyzerData.config.underConsumptionMultiplier.toFixed(2)}
                                    x avg · Waste window{" "}
                                    {analyzerData.config.wasteWindowStartDays}-
                                    {analyzerData.config.wasteWindowEndDays} days.
                                </p>
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Consumption analyzer is currently disabled in system settings.
                            </p>
                        )}
                    </Card>

                    {/* Detected Items from OCR */}
                    {detectedItems.length > 0 && (
                        <Card className="border-2 border-border p-6 bg-card rounded-none shadow-md">
                            <h4 className="font-bold mb-4 flex items-center gap-2 uppercase tracking-wide text-sm text-foreground">
                                Detected Items - Review & Add
                            </h4>
                            <div className="space-y-2">
                                {detectedItems.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-2 text-sm p-2 rounded-none"
                                        style={{
                                            backgroundColor: item.isExactMatch
                                                ? "var(--accent)"
                                                : "transparent",
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={!!item.isSelected}
                                            onChange={(e) => {
                                                const newItems = [...detectedItems];
                                                newItems[index].isSelected = e.target.checked;
                                                setDetectedItems(newItems);
                                            }}
                                        />
                                        <input
                                            value={item.name}
                                            onChange={(e) => {
                                                const newItems = [...detectedItems];
                                                newItems[index].name = e.target.value;
                                                setDetectedItems(newItems);
                                            }}
                                            className={`flex-1 bg-transparent p-1 border-2 rounded-none ${
                                                item.isExactMatch
                                                    ? "border-transparent"
                                                    : "border-dashed border-yellow-500"
                                            }`}
                                        />
                                        <span className="text-muted-foreground w-24">
                                            {item.matchedCategory || "Other"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end mt-4">
                                <Button
                                    onClick={handleSaveScannedItems}
                                    disabled={isPending}
                                    className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md"
                                >
                                    {isPending ? (
                                        <Loader className="w-5 h-5 animate-spin" />
                                    ) : (
                                        "Add Selected Items"
                                    )}
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* Inventory list */}
                    <div className="space-y-3">
                            {inventory.map((item) => (
                            <div
                                key={item.id}
                                className="group flex items-center justify-between border-2 border-border p-4 bg-card shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
                            >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-muted/20 border-2 border-border flex items-center justify-center font-head font-bold text-xl text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                            {item.name.charAt(0)}
                                        </div>
                                        <div>
                                        <h4 className="font-bold text-lg leading-none uppercase text-foreground">
                                            {item.name}
                                        </h4>
                                            <div className="flex gap-2 mt-1">
                                            <span className="text-xs font-bold bg-muted/30 px-1 border border-border text-muted-foreground">
                                                {item.category}
                                            </span>
                                            <span className="text-xs font-bold text-muted-foreground">
                                                Exp:{" "}
                                                {new Date(
                                                    item.expiryDate
                                                ).toLocaleDateString()}
                                            </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                    <span className="font-head font-bold text-2xl text-foreground hidden sm:inline">
                                        {item.quantity}{" "}
                                        <span className="text-sm font-sans font-normal text-muted-foreground">
                                            {item.unit}
                                        </span>
                                    </span>
                                        <form action={logConsumption}>
                                            <input type="hidden" name="itemId" value={item.id} />
                                            <input type="hidden" name="itemName" value={item.name} />
                                            <input type="hidden" name="category" value={item.category} />
                                            <input type="hidden" name="quantity" value="1" />
                                        <Button
                                            size="icon"
                                            variant="outline"
                                            className="border-2 border-border rounded-none h-10 w-10 hover:bg-primary hover:text-primary-foreground transition-colors"
                                            title="Consume 1"
                                        >
                                                <Utensils className="w-5 h-5" />
                                            </Button>
                                        </form>
                                    <Button
                                        onClick={() => setItemToDonate(item)}
                                        size="icon"
                                        variant="outline"
                                        className="border-2 border-border rounded-none h-10 w-10 hover:bg-primary hover:text-primary-foreground transition-colors"
                                        title="Share Item"
                                    >
                                            <Share2 className="w-5 h-5" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {inventory.length === 0 && (
                                <div className="p-12 border-2 border-dashed border-muted text-muted-foreground text-center font-bold uppercase tracking-widest">
                                    No items tracked. Add something above!
                                </div>
                            )}
                        </div>

                    {/* Other widgets */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
                            <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <h3 className="font-head font-black uppercase mb-2 text-xl">
                                Receipt Scanner
                            </h3>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">
                                Go to the dedicated scanner page for multi-item review.
                            </p>
                                <Link href="/scanner">
                                    <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    <Upload className="mr-2 w-4 h-4" /> Launch Scanner
                                </Button>
                            </Link>
                        </Card>

                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <h3 className="font-head font-black uppercase mb-2 text-xl">
                                Food Scan
                            </h3>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">
                                Scan food items from receipts or labels instantly.
                            </p>
                            <Link href="/upload">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    <Camera className="mr-2 w-4 h-4" /> Scan Food
                                </Button>
                            </Link>
                        </Card>

                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <h3 className="font-head font-black uppercase mb-2 text-xl">
                                Sustaina-Chef
                            </h3>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">
                                Don't know what to cook? Let AI decide.
                            </p>
                            <Link href="/recipes">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    <ChefHat className="mr-2 w-4 h-4" /> Open Chef
                                </Button>
                            </Link>
                        </Card>

                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <h3 className="font-head font-black uppercase mb-2 text-xl flex items-center gap-2">
                                <Bot className="w-5 h-5" />
                                NourishBot
                            </h3>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">
                                Chat about waste reduction, nutrition & budget meals.
                            </p>
                            <Link href="/nourishbot">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    Open NourishBot
                                    </Button>
                                </Link>
                            </Card>

                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <h3 className="font-head font-black uppercase mb-2 text-xl flex items-center gap-2">
                                <Scale className="w-5 h-5" />
                                AI Waste Estimation
                            </h3>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">
                                See how much food and money you’re wasting.
                            </p>
                            <Link href="/waste-estimator">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    View Estimates
                                </Button>
                            </Link>
                        </Card>

                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <h3 className="font-head font-black uppercase mb-2 text-xl flex items-center gap-2">
                                <Salad className="w-5 h-5" />
                                AI Meal Optimization
                            </h3>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">
                                Plan your weekly meals within budget and reduce waste.
                            </p>
                            <Link href="/meal-optimizer">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    Optimize My Week
                                </Button>
                            </Link>
                        </Card>

                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <h3 className="font-head font-black uppercase mb-2 text-xl flex items-center gap-2">
                                <Apple className="w-5 h-5" />
                                Nutrient Gaps
                            </h3>
                            <p className="text-sm font-medium mb-4 text-secondary-foreground/80">
                                See which nutrients you might be missing.
                            </p>
                            <p className="text-xs uppercase text-muted-foreground font-bold mb-4">
                                Potential gaps: {nutrientSummary?.gaps?.length ?? 0}
                            </p>
                            <Link href="/nutrient-gaps">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    Check My Gaps
                                </Button>
                            </Link>
                        </Card>

                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-head font-black uppercase text-xl flex items-center gap-2">
                                    <AlertTriangle className="w-5 h-5" />
                                    Expiration Risk
                                </h3>
                                {analyzerData?.expirationRiskSummary?.highRiskCount ? (
                                    <Badge className="bg-destructive text-destructive-foreground rounded-none border-border">
                                        High risk: {analyzerData.expirationRiskSummary.highRiskCount}
                                    </Badge>
                                ) : (
                                    <Badge className="bg-muted text-muted-foreground rounded-none border-border">
                                        All clear
                                    </Badge>
                                )}
                            </div>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">
                                See which items you should use first.
                            </p>
                            <Link href="/expiration-risk">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    View At-Risk Items
                                </Button>
                            </Link>
                        </Card>

                        <Card className="border-2 border-border p-8 bg-secondary rounded-none shadow-lg text-secondary-foreground">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-head font-black uppercase text-xl flex items-center gap-2">
                                    <Globe2 className="w-5 h-5" />
                                    SDG Impact Score
                                </h3>
                                <Badge className="rounded-none bg-foreground text-background border-border">
                                    {sdgSummary?.personalScore != null
                                        ? `${sdgSummary.personalScore}/100`
                                        : "New"}
                                </Badge>
                            </div>
                            <p className="text-sm font-medium mb-6 text-secondary-foreground/80">
                                Track your progress on waste & nutrition.
                            </p>
                            <Link href="/sdg-score">
                                <Button className="w-full h-12 border-2 border-secondary-foreground bg-background text-foreground font-bold rounded-none hover:bg-primary hover:text-primary-foreground shadow-sm transition-all">
                                    View My Score
                                </Button>
                            </Link>
                        </Card>

                            <div className="border-2 border-border bg-card p-6 shadow-md rounded-none">
                            <h3 className="font-head font-black uppercase text-lg mb-4 border-b-2 border-border pb-2 text-foreground">
                                Recent Logs
                            </h3>
                                <ul className="space-y-3">
                                    {logs.map((log) => (
                                    <li
                                        key={log.id}
                                        className="text-sm flex justify-between items-center"
                                    >
                                        <span className="font-bold truncate text-foreground">
                                            {log.itemName}
                                        </span>
                                        <span className="text-xs font-mono bg-muted/20 px-1 border border-border text-muted-foreground">
                                            -{log.quantity}
                                        </span>
                                        </li>
                                    ))}
                                {logs.length === 0 && (
                                    <li className="text-xs text-muted-foreground italic">
                                        No recent activity
                                    </li>
                                )}
                                </ul>
                            </div>

                            <div className="border-2 border-border bg-card p-6 shadow-md rounded-none">
                                <div className="flex justify-between items-center mb-4">
                                <h3 className="font-head font-black uppercase text-lg text-foreground">
                                    Tips
                                </h3>
                                <Link
                                    href="/resources"
                                    className="text-xs font-bold underline decoration-2 hover:text-primary text-foreground"
                                >
                                    VIEW ALL
                                </Link>
                                </div>
                                <div className="space-y-4">
                                    {resources.map((res) => (
                                    <div
                                        key={res.id}
                                        className="text-sm border-l-4 border-primary pl-3"
                                    >
                                        <p className="font-bold leading-tight text-foreground">
                                            {res.title}
                                        </p>
                                        <Link
                                            href={`/resources`}
                                            className="text-[10px] uppercase font-bold text-muted-foreground hover:text-primary flex items-center mt-1"
                                        >
                                            Read <ArrowRight className="w-3 h-3 ml-1" />
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                    <div className="border-2 border-border bg-card p-6 shadow-md rounded-none">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-head font-black uppercase text-lg text-foreground">
                                Feature Analysis
                            </h3>
                            <Badge className="bg-secondary text-secondary-foreground border border-border rounded-none px-2 py-0.5 text-[10px] font-black tracking-widest">
                                LIVE
                            </Badge>
                        </div>
                        <div className="space-y-3 text-sm text-foreground">
                            <div className="flex justify-between border-b border-border pb-2">
                                <span className="font-bold uppercase tracking-wide">
                                    OCR Match Rate
                                </span>
                                <span className="font-mono">
                                    {stats?.ocrMatchRate ?? "82%"}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-border pb-2">
                                <span className="font-bold uppercase tracking-wide">
                                    Avg. Scan Time
                                </span>
                                <span className="font-mono">
                                    {stats?.avgScanTime ?? "6s"}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-border pb-2">
                                <span className="font-bold uppercase tracking-wide">
                                    AI Recipes Tried
                                </span>
                                <span className="font-mono">
                                    {stats?.recipesTried ?? logs.length}
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground italic">
                                Insights update after each scan or recipe session.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}