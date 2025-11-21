interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    options: { label: string; value: string }[];
}

export function FormSelect({ label, options, className, ...props }: FormSelectProps) {
    return (
        <div className="space-y-2">
            <label className="font-bold text-sm uppercase tracking-wide text-foreground">
                {label}
            </label>
            <div className="relative">
                <select
                    {...props}
                    className="w-full h-12 px-4 border-2 border-border rounded-none bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all appearance-none cursor-pointer"
                >
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                {/* Custom Chevron */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="square"/>
                    </svg>
                </div>
            </div>
        </div>
    );
}
