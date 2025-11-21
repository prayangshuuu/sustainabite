// src/components/inventory/OCRProcessor.tsx
"use client";

import { useState, useEffect, useCallback } from 'react';
import { createWorker } from 'tesseract.js';
import { findBestMatch } from 'string-similarity';
import { getMasterFoodList } from '@/app/actions/ocr-actions';
import { addDays } from 'date-fns';

// 1. Define the clear, structured result shape
export interface ParsedLine {
    id: string; // Unique ID for React keys
    rawText: string;
    name: string; // Raw name detected by OCR
    quantity: number;
    unit: string;
    expiryDate: Date | null;
    
    // Confidence scores for each field
    confidence: {
        name: number;
        quantity: number;
        expiry: number;
    };

    // Matched data from our FoodReference DB
    isExactMatch: boolean; // True if high confidence + known FoodReference
    matchedName: string; // Canonical name from FoodReference or cleaned raw name
    matchedCategory: string; // Category from FoodReference or 'Other'
    matchedExpiryDays: number; // Typical expiry from FoodReference or default
}

type MasterFoodItem = {
    name: string;
    category: string;
    typicalExpiry: number;
};

// --- Helper Functions for Parsing ---

// List of all possible unit variations
const UNIT_PATTERNS = [
    /\b(\d+\.?\d*)\s*(kg|kilogram|kilograms?)\b/gi,
    /\b(\d+\.?\d*)\s*(g|gram|grams?)\b/gi,
    /\b(\d+\.?\d*)\s*(l|liter|liters?|litre|litres?)\b/gi,
    /\b(\d+\.?\d*)\s*(ml|milliliter|milliliters?|millilitre|millilitres?)\b/gi,
    /\b(\d+\.?\d*)\s*(x|pcs|pieces?)\b/gi,
];

const parseQuantity = (line: string): { quantity: number; unit: string; confidence: number; remainingText: string } => {
    let bestMatch: { quantity: number; unit: string; remainingText: string } | null = null;
    
    // Try to find quantity and unit together (e.g., "1 kg", "2.5 kg", "500g", "3x")
    for (const pattern of UNIT_PATTERNS) {
        // Reset regex lastIndex for global patterns
        pattern.lastIndex = 0;
        const match = pattern.exec(line);
        if (match && match[1] && match[2]) {
            const fullMatch = match[0];
            const qty = parseFloat(match[1]);
            const unitStr = match[2].toLowerCase();
            
            // Normalize unit
            let normalizedUnit = 'pcs';
            if (unitStr.includes('kg') || unitStr.includes('kilogram')) normalizedUnit = 'kg';
            else if (unitStr.includes('g') && !unitStr.includes('kg') && !unitStr.includes('gram')) normalizedUnit = 'g';
            else if (unitStr.includes('gram')) normalizedUnit = 'g';
            else if (unitStr.includes('l') && !unitStr.includes('ml')) normalizedUnit = 'L';
            else if (unitStr.includes('ml') || unitStr.includes('milliliter')) normalizedUnit = 'ml';
            else if (unitStr.includes('x') || unitStr.includes('pcs') || unitStr.includes('piece')) normalizedUnit = 'pcs';
            
            bestMatch = {
                quantity: qty,
                unit: normalizedUnit,
                remainingText: line.replace(fullMatch, '').trim()
            };
            break; // Use first match
        }
    }
    
    if (bestMatch) {
        return {
            quantity: bestMatch.quantity,
            unit: bestMatch.unit,
            confidence: 0.9,
            remainingText: bestMatch.remainingText,
        };
    }
    
    // If no unit found, try to find just quantity
    const qtyOnlyRegex = /\b(\d+\.?\d*)\b/;
    const qtyMatch = line.match(qtyOnlyRegex);
    if (qtyMatch) {
        return {
            quantity: parseFloat(qtyMatch[1]),
            unit: 'pcs',
            confidence: 0.7,
            remainingText: line.replace(qtyOnlyRegex, '').trim(),
        };
    }
    
    return { quantity: 1, unit: 'pcs', confidence: 0.3, remainingText: line };
};

const parseExpiryDate = (line: string): { expiryDate: Date | null; confidence: number; remainingText: string } => {
    const expiryKeywords = /(exp|expiry|use by|best before)/i;
    // Regex to match various date formats: YYYY-MM-DD, DD/MM/YYYY, MM/DD/YYYY, DD Mon YYYY
    const dateRegex = /(\d{4}[-/]\d{1,2}[-/]\d{1,2})|(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})|(\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{2,4})/i;
    
    if (expiryKeywords.test(line)) {
        const dateMatch = line.match(dateRegex);
        if (dateMatch) {
            try {
                const parsedDate = new Date(dateMatch[0]);
                // Basic validation to avoid invalid dates like 00/00/00
                if (!isNaN(parsedDate.getTime())) {
                    return { expiryDate: parsedDate, confidence: 0.95, remainingText: line.replace(dateRegex, '').replace(expiryKeywords, '').trim() };
                }
            } catch (e) { /* Fall through */ }
        }
    }
    return { expiryDate: null, confidence: 0, remainingText: line };
};

// --- The Main OCR Hook ---

export const useOCRProcessor = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [masterFoodList, setMasterFoodList] = useState<MasterFoodItem[]>([]);

    useEffect(() => {
        getMasterFoodList().then(setMasterFoodList);
    }, []);

    const processImage = useCallback(async (imageFile: File): Promise<ParsedLine[]> => {
        if (!imageFile || masterFoodList.length === 0) return [];

        setIsProcessing(true);
        setProgress(0);

        // Initialize Tesseract worker
        const worker = await createWorker('eng', 1, { logger: m => { if (m.status === 'recognizing text') setProgress(Math.round(m.progress * 100)); } });
        const { data: { text } } = await worker.recognize(imageFile);
        await worker.terminate();

        // --- OCR PIPELINE ---

        // 1. Raw text to lines, filter out very short lines
        const lines = text.split('\n').filter(line => line.trim().length > 3);
        const foodNames = masterFoodList.map(f => f.name);

        // Helper function to remove units from text
        const removeUnitsFromText = (text: string): string => {
            const unitWords = [
                'kg', 'kilogram', 'kilograms', 'kilogramme', 'kilogrammes',
                'g', 'gram', 'grams', 'gramme', 'grammes',
                'l', 'liter', 'liters', 'litre', 'litres',
                'ml', 'milliliter', 'milliliters', 'millilitre', 'millilitres',
                'pcs', 'pieces', 'piece', 'x'
            ];
            
            // Remove units that appear as whole words
            let cleaned = text;
            for (const unit of unitWords) {
                const regex = new RegExp(`\\b${unit}\\b`, 'gi');
                cleaned = cleaned.replace(regex, '').trim();
            }
            
            // Remove numbers and special characters, but keep spaces
            cleaned = cleaned.replace(/[^a-zA-Z\s]/g, ' ').trim();
            
            // Remove extra whitespace
            cleaned = cleaned.replace(/\s+/g, ' ').trim();
            
            return cleaned;
        };

        // 2. Parse each line for quantity, expiry, and name
        let initialResults: Omit<ParsedLine, 'id' | 'isExactMatch' | 'matchedName' | 'matchedCategory' | 'matchedExpiryDays'>[] = lines.map((line, index) => {
            const qtyResult = parseQuantity(line);
            const expiryResult = parseExpiryDate(qtyResult.remainingText);
            
            // Clean the name by removing units and special characters
            let name = removeUnitsFromText(expiryResult.remainingText);
            
            // If name is empty or too short, try to extract from original line
            if (!name || name.length < 2) {
                // Remove quantity and unit patterns from original line
                const cleanedLine = line
                    .replace(/\d+\.?\d*\s*(x|pcs|kg|kilogram|g|gram|l|liter|ml|milliliter)\b/gi, '')
                    .replace(/\d+\.?\d*/g, '')
                    .replace(/[^a-zA-Z\s]/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();
                name = removeUnitsFromText(cleanedLine);
            }
            
            return { 
                rawText: line, 
                name: name || 'Unknown', 
                quantity: qtyResult.quantity, 
                unit: qtyResult.unit, 
                expiryDate: expiryResult.expiryDate, 
                confidence: { name: 0, quantity: qtyResult.confidence, expiry: expiryResult.confidence } 
            };
        }).filter(l => l.name && l.name.length >= 2 && l.name !== 'Unknown'); // Filter out invalid names

        // 3. Match names against FoodReference DB and structure the final data
        let structuredResults: ParsedLine[] = initialResults.map((line, index) => {
            // Clean the name one more time before matching (remove any remaining units)
            const nameForMatching = removeUnitsFromText(line.name.toLowerCase());
            
            const { bestMatch, bestMatchIndex } = findBestMatch(nameForMatching, foodNames.map(n => n.toLowerCase()));
            const matchedFood = masterFoodList[bestMatchIndex];
            
            // Use a slightly lower threshold for matching to catch more items
            const isExactMatch = bestMatch.rating >= 0.75 && line.confidence.quantity > 0.3;
            
            // For non-matched items, ensure the name doesn't contain units
            const finalName = isExactMatch ? matchedFood.name : removeUnitsFromText(line.name);

            return {
                ...line,
                id: `${Date.now()}-${index}`, // Unique ID for React keys
                isExactMatch,
                confidence: { ...line.confidence, name: bestMatch.rating },
                matchedName: isExactMatch ? matchedFood.name : finalName, // Use canonical name if exact match, else cleaned name
                matchedCategory: isExactMatch ? matchedFood.category : 'Other', // Use canonical category if exact match, else 'Other'
                matchedExpiryDays: isExactMatch ? matchedFood.typicalExpiry : 7, // Use typical expiry if exact match, else default
                // Use parsed expiry if available, else inferred from FoodReference, else default
                expiryDate: line.expiryDate || (isExactMatch ? addDays(new Date(), matchedFood.typicalExpiry) : addDays(new Date(), 7)),
            };
        });

        // 4. Aggregate quantities for identical items (after matching)
        const aggregatedMap = new Map<string, ParsedLine>();
        structuredResults.forEach(line => {
            const key = line.matchedName!.toLowerCase();
            if (aggregatedMap.has(key)) {
                const existing = aggregatedMap.get(key)!;
                existing.quantity += line.quantity;
                // Keep the earliest expiry date when merging
                if (line.expiryDate && existing.expiryDate && line.expiryDate < existing.expiryDate) {
                    existing.expiryDate = line.expiryDate;
                }
                // If one is an exact match, the merged one is an exact match
                existing.isExactMatch = existing.isExactMatch || line.isExactMatch;
                // Update confidence (use max for name confidence)
                existing.confidence.name = Math.max(existing.confidence.name, line.confidence.name);
            } else {
                aggregatedMap.set(key, { ...line }); // Clone to avoid reference issues
            }
        });

        setIsProcessing(false);
        return Array.from(aggregatedMap.values());

    }, [masterFoodList]);

    return { isProcessing, progress, processImage };
};