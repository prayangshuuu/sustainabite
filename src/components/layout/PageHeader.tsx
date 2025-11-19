import { cn } from "@/lib/utils";

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    className?: string;
    children?: React.ReactNode; // For action buttons on the right
}

export function PageHeader({ title, subtitle, className, children }: PageHeaderProps) {
    return (
        <div className={cn("flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-border pb-4 mb-8", className)}>
            <div>
                <h1 className="text-3xl md:text-4xl font-head font-black uppercase tracking-tight text-foreground leading-none">
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-muted-foreground font-bold mt-2 text-sm md:text-base border-l-4 border-primary pl-3">
                        {subtitle}
                    </p>
                )}
            </div>
            {children && (
                <div className="flex items-center gap-3 self-start md:self-center">
                    {children}
                </div>
            )}
        </div>
    );
}