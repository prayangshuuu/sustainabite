import { subDays, differenceInCalendarDays, isSameDay } from "date-fns";
import type { ConsumptionLog, InventoryItem } from "@prisma/client";

type HeatmapCell = {
    category: string;
    quantity: number;
    intensity: number;
};

type HeatmapInsight = {
    day: string;
    intensities: HeatmapCell[];
};

export type WasteRiskItem = {
    id: string;
    name: string;
    category: string;
    daysToExpiry: number;
    reason: string;
};

export interface AnalyzerConfig {
    weeklyTrends: boolean;
    wastePrediction: boolean;
    imbalanceFlags: boolean;
    heatmap: boolean;
    overConsumptionMultiplier: number;
    underConsumptionMultiplier: number;
    imbalanceThreshold: number;
    wasteWindowStartDays: number;
    wasteWindowEndDays: number;
}

export const defaultAnalyzerConfig: AnalyzerConfig = {
    weeklyTrends: true,
    wastePrediction: true,
    imbalanceFlags: true,
    heatmap: true,
    overConsumptionMultiplier: 1.3,
    underConsumptionMultiplier: 0.5,
    imbalanceThreshold: 0.35,
    wasteWindowStartDays: 3,
    wasteWindowEndDays: 7,
};

export interface ConsumptionAnalysis {
    generatedAt: string;
    weeklyCategoryTrends: Record<string, number[]>;
    weeklyHighlights: string[];
    overConsumptionCategories: string[];
    underConsumptionCategories: string[];
    wasteRiskItems: WasteRiskItem[];
    imbalanceAlerts: string[];
    heatmap: HeatmapInsight[];
    config: AnalyzerConfig;
}

export function generateConsumptionAnalysis(
    logs: ConsumptionLog[],
    inventory: InventoryItem[],
    config: AnalyzerConfig
): ConsumptionAnalysis {
    const now = new Date();
    const last30Days = subDays(now, 30);
    const last14Days = subDays(now, 14);
    const recentLogs = logs.filter((log) => log.loggedAt >= last30Days);
    const recentCategoryUsage = logs
        .filter((log) => log.loggedAt >= last14Days)
        .reduce<Record<string, number>>((acc, log) => {
            const category = log.category || "Other";
            acc[category] = (acc[category] || 0) + log.quantity;
            return acc;
        }, {});

    const includeTrends = config.weeklyTrends !== false;
    const includeWastePrediction = config.wastePrediction !== false;
    const includeImbalance = config.imbalanceFlags !== false;
    const includeHeatmap = config.heatmap !== false;

    const weeklyCategoryTrends = includeTrends
        ? recentLogs.reduce<Record<string, number[]>>((acc, log) => {
              const category = log.category || "Other";
              if (!acc[category]) {
                  acc[category] = new Array(7).fill(0);
              }
              acc[category][log.loggedAt.getDay()] += log.quantity;
              return acc;
          }, {})
        : {};

    const totalsByCategory = Object.entries(weeklyCategoryTrends).reduce<Record<string, number>>(
        (acc, [category, values]) => {
            acc[category] = values.reduce((sum, value) => sum + value, 0);
            return acc;
        },
        {}
    );

    const averageConsumption =
        Object.values(totalsByCategory).reduce((sum, val) => sum + val, 0) /
        (Object.keys(totalsByCategory).length || 1);

    const overConsumptionCategories = includeTrends
        ? Object.entries(totalsByCategory)
              .filter(
                  ([, value]) =>
                      value >= averageConsumption * config.overConsumptionMultiplier && value > 0
              )
              .map(([category]) => category)
        : [];

    const underConsumptionCategories = includeTrends
        ? Object.entries(totalsByCategory)
              .filter(
                  ([, value]) => value > 0 && value <= averageConsumption * config.underConsumptionMultiplier
              )
              .map(([category]) => category)
        : [];

    const imbalanceAlerts: string[] = [];
    const patternChecks: { label: string; keywords: string[] }[] = [
        { label: "vegetable intake", keywords: ["veg", "green", "vegetable"] },
        { label: "protein intake", keywords: ["protein", "meat", "bean", "fish", "egg"] },
        { label: "fruit intake", keywords: ["fruit", "citrus", "berry"] },
    ];
    if (includeImbalance) {
        patternChecks.forEach(({ label, keywords }) => {
            const total = Object.entries(totalsByCategory).reduce((sum, [category, value]) => {
                const lower = category.toLowerCase();
                return keywords.some((keyword) => lower.includes(keyword)) ? sum + value : sum;
            }, 0);
            if (total <= averageConsumption * config.imbalanceThreshold) {
                imbalanceAlerts.push(
                    `Low ${label} detected (<= ${(config.imbalanceThreshold * 100).toFixed(0)}% of avg).`
                );
            }
        });
    }

    const wasteRiskItems: WasteRiskItem[] = includeWastePrediction
        ? inventory
              .map((item) => {
                  const daysToExpiry = differenceInCalendarDays(item.expiryDate, now);
                  return { item, daysToExpiry };
              })
              .filter(
                  ({ daysToExpiry }) =>
                      daysToExpiry >= config.wasteWindowStartDays &&
                      daysToExpiry <= config.wasteWindowEndDays
              )
              .map(({ item, daysToExpiry }) => {
                  const categoryUsage = recentCategoryUsage[item.category] || 0;
                  const reasonParts = [`Expires in ${daysToExpiry} day(s)`];
                  if (categoryUsage < item.quantity) {
                      reasonParts.push(`low recent ${item.category.toLowerCase()} usage`);
                  }
                  return {
                      id: item.id,
                      name: item.name,
                      category: item.category,
                      daysToExpiry,
                      reason: reasonParts.join("; "),
                  };
              })
              .slice(0, 5)
        : [];

    const expirationRiskSummary = includeWastePrediction
        ? {
              highRiskCount: wasteRiskItems.filter(
                  (item) => item.daysToExpiry <= config.wasteWindowStartDays
              ).length,
          }
        : { highRiskCount: 0 };

    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weeklyHighlights: string[] = [];
    if (includeTrends) {
        Object.entries(weeklyCategoryTrends).forEach(([category, values]) => {
            const weekendTotal = (values[0] || 0) + (values[6] || 0);
            const weekdayTotal = values.slice(1, 6).reduce((sum, val) => sum + val, 0);
            if (weekendTotal > weekdayTotal * 1.2) {
                weeklyHighlights.push(`High ${category.toLowerCase()} intake on weekends`);
            }
            const maxIndex = values.reduce(
                (acc, val, idx, arr) => (val > arr[acc] ? idx : acc),
                0
            );
            if (values[maxIndex] > 0) {
                weeklyHighlights.push(`Peak ${category.toLowerCase()} usage on ${dayLabels[maxIndex]}`);
            }
        });
    }

    const heatmap: HeatmapInsight[] = includeHeatmap
        ? (() => {
              const categoriesForHeatmap = new Set(
                  logs.map((log) => log.category || "Other") || ["General"]
              );
              if (!categoriesForHeatmap.size) {
                  categoriesForHeatmap.add("General");
              }
              const heatmapRange = Array.from({ length: 7 }, (_, idx) => subDays(now, 6 - idx));
              return heatmapRange.map((date) => {
                  const intensities: HeatmapCell[] = Array.from(categoriesForHeatmap).map(
                      (category) => {
                          const quantity = logs
                              .filter(
                                  (log) =>
                                      (log.category || "Other") === category &&
                                      isSameDay(log.loggedAt, date)
                              )
                              .reduce((sum, log) => sum + log.quantity, 0);
                          const normalizedDenominator = Math.max(
                              1,
                              config.overConsumptionMultiplier * 3
                          );
                          const intensity =
                              quantity === 0
                                  ? 0
                                  : Math.min(1, quantity / normalizedDenominator);
                          return {
                              category,
                              quantity,
                              intensity: Number(intensity.toFixed(2)),
                          };
                      }
                  );
                  return {
                      day: date.toLocaleDateString("en-US", { weekday: "short" }),
                      intensities,
                  };
              });
          })()
        : [];

    return {
        generatedAt: now.toISOString(),
        weeklyCategoryTrends: includeTrends ? weeklyCategoryTrends : {},
        weeklyHighlights: includeTrends ? weeklyHighlights.slice(0, 4) : [],
        overConsumptionCategories,
        underConsumptionCategories,
        wasteRiskItems,
        imbalanceAlerts,
        heatmap,
        config,
        expirationRiskSummary,
    };
}

