// src/components/inventory/OCRProcessor.tsx
"use client";

import { useState, useEffect, useCallback } from 'react';
import { createWorker } from 'tesseract.js';
import { findBestMatch } from 'string-similarity';
import { getMasterFoodList } from '@/app/actions/ocr-actions';

export interface OCRResult {
    name: string;
    category: string;
    expiry: number;
    quantity: number;
    confidence: number;
    isMatch: boolean;
}

type MasterFoodItem = {
    name: string;
    category: string;
    typicalExpiry: number;
};

export const useOCRProcessor = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [masterFoodList, setMasterFoodList] = useState<MasterFoodItem[]>([]);

    useEffect(() => {
        const fetchList = async () => {
            const list = await getMasterFoodList();
            setMasterFoodList(list);
        };
        fetchList();
    }, []);

    const processImage = useCallback(async (imageFile: File): Promise<OCRResult[]> => {
        if (!imageFile || masterFoodList.length === 0) {
            return [];
        }

        setIsProcessing(true);
        setProgress(0);

        const worker = await createWorker('eng', 1, {
            logger: m => {
                if (m.status === 'recognizing text') {
                    setProgress(Math.round(m.progress * 100));
                }
            },
        });

        const { data: { text } } = await worker.recognize(imageFile);
        await worker.terminate();

        const lines = text.split('\n').filter(line => line.trim() !== "" && line.length > 2);
        const foodNames = masterFoodList.map(f => f.name);

        const initialResults: OCRResult[] = lines.map(line => {
            const cleanedLine = line.replace(/[^a-zA-Z\s]/g, '').trim();
            if (!cleanedLine) return null;

            const { bestMatch, bestMatchIndex } = findBestMatch(cleanedLine.toLowerCase(), foodNames.map(n => n.toLowerCase()));

            if (bestMatch.rating > 0.5) {
                const matchedFood = masterFoodList[bestMatchIndex];
                return {
                    name: matchedFood.name,
                    category: matchedFood.category,
                    expiry: matchedFood.typicalExpiry,
                    quantity: 1,
                    confidence: bestMatch.rating,
                    isMatch: true,
                };
            } else {
                return {
                    name: cleanedLine,
                    category: 'Other',
                    expiry: 7,
                    quantity: 1,
                    confidence: 0,
                    isMatch: false,
                };
            }
        }).filter((item): item is OCRResult => item !== null);

        // **THE FIX**: Group and merge duplicate items
        const mergedResults = new Map<string, OCRResult>();
        initialResults.forEach(item => {
            const key = item.name.toLowerCase();
            if (mergedResults.has(key)) {
                const existing = mergedResults.get(key)!;
                existing.quantity += 1;
            } else {
                mergedResults.set(key, { ...item });
            }
        });
        
        setIsProcessing(false);
        return Array.from(mergedResults.values());

    }, [masterFoodList]);

    return { isProcessing, progress, processImage };
};