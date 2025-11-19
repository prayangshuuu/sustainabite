import { cn } from "@/lib/utils";

interface AuthCardHeaderProps {
    title: string;
    subtitle: string;
    className?: string;
}

export function AuthCardHeader({ title, subtitle, className }: AuthCardHeaderProps) {
    return (
        <div className={cn("p-8 border-b-2 border-border", className)}>
            <h1 className="text-3xl font-head font-black uppercase text-center tracking-tight">
                {title}
            </h1>
            <p className="text-center font-bold text-sm mt-2 opacity-90">
                {subtitle}
            </p>
        </div>
    );
}