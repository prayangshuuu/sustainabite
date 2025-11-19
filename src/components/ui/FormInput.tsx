import React from "react";

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

export function FormInput({ label, className, ...props }: FormInputProps) {
    return (
        <div className="space-y-2">
            <label className="font-bold text-sm uppercase tracking-wide text-foreground">
                {label}
            </label>
            <input
                {...props}
                className="w-full h-12 px-4 border-2 border-border rounded-none bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-muted-foreground/50"
            />
        </div>
    );
}