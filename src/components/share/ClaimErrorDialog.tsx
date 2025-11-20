// src/components/share/ClaimErrorDialog.tsx
"use client";

import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { XCircle } from "lucide-react";

interface ClaimErrorDialogProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
}

export function ClaimErrorDialog({ isOpen, onClose, title, message }: ClaimErrorDialogProps) {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-in fade-in-0"
            onClick={onClose}
        >
            <Card 
                className="border-2 border-border shadow-xl rounded-none bg-card w-full max-w-md p-0 animate-in zoom-in-95"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 border-b-2 border-border flex items-center gap-4 bg-destructive text-destructive-foreground">
                    <XCircle className="w-8 h-8" />
                    <h2 className="font-head text-2xl font-bold">{title}</h2>
                </div>
                <div className="p-8 space-y-8">
                    <p className="text-xl text-center text-muted-foreground font-medium">{message}</p>
                    <div className="flex justify-center">
                        <Button 
                            onClick={onClose}
                            variant="secondary" 
                            className="border-2 border-border rounded-none font-bold shadow-md w-full max-w-xs h-12 text-lg"
                        >
                            Got it
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}