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

    // Pre-fetch the master food list on component mount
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

        const lines = text.split('\n').filter(line => line.trim() !== "");
        const foodNames = masterFoodList.map(f => f.name);

        const results: OCRResult[] = lines.map(line => {
            const cleanedLine = line.replace(/[^a-zA-Z\s]/g, '').trim();
            if (!cleanedLine) return null;

            const { bestMatch, bestMatchIndex } = findBestMatch(cleanedLine, foodNames);

            if (bestMatch.rating > 0.3) { // Confidence threshold
                const matchedFood = masterFoodList[bestMatchIndex];
                return {
                    name: matchedFood.name,
                    category: matchedFood.category,
                    expiry: matchedFood.typicalExpiry,
                    quantity: 1, // Default quantity
                    confidence: bestMatch.rating,
                };
            }
            return null;
        }).filter((item): item is OCRResult => item !== null);
        
        setIsProcessing(false);
        return results;

    }, [masterFoodList]);

    return { isProcessing, progress, processImage };
};