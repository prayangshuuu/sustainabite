import Link from "next/link";

export function Footer() {
    return (
        <footer className="border-t-2 border-border bg-foreground text-background py-12 mt-auto">
            <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">

                {/* Left Side: Branding */}
                <div className="text-center md:text-left">
                    <h3 className="font-head font-black text-2xl text-primary tracking-tight mb-1">SUSTAINABITE</h3>
                    <p className="text-sm text-white/60 font-medium">
                        SDG 2: Zero Hunger & SDG 12: Responsible Consumption
                    </p>
                </div>

                {/* Right Side: Hackathon Info & Links */}
                <div className="text-center md:text-right">
                    <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-2">
                        InnovateX Hackathon 2025
                    </p>
                    <div className="flex gap-6 justify-center md:justify-end text-sm font-bold text-background/90">
                        <span className="cursor-not-allowed opacity-50 hover:text-primary transition-colors">Privacy Policy</span>
                        <span className="cursor-not-allowed opacity-50 hover:text-primary transition-colors">Terms of Service</span>
                        <span className="text-primary hover:underline decoration-2 underline-offset-4 cursor-pointer">Team Off By One</span>
                    </div>
                </div>

            </div>
        </footer>
    );
}