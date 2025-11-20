// src/components/layout/Footer.tsx
import Link from "next/link";

export function Footer() {
    return (
        <footer className="border-t-2 border-border bg-foreground text-background py-12 mt-auto">
            <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">

                {/* Left Side: Branding + Logo */}
                <div className="text-center md:text-left">
                    <Link
                        href="/"
                        className="flex items-center gap-2 justify-center md:justify-start"
                    >
                        <div className="w-8 h-8 bg-primary border-2 border-border shadow-sm" />
                        <span className="text-xl font-head font-bold tracking-tight text-background">
                            SUSTAINABITE
                        </span>
                    </Link>

                    {/* NEW TEXT */}
                    <p className="text-sm text-white/60 font-medium mt-2">
                        Designed &amp; Developed by{" "}
                        <Link
                            href="/about"
                            className="text-primary hover:underline decoration-2 underline-offset-4 font-semibold"
                        >
                            Team Off By One
                        </Link>
                    </p>
                </div>

                {/* Right Side: Hackathon Info & Links */}
                <div className="text-center md:text-right">
                    <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-2">
                        Project for InnovateX Hackathon 2025
                    </p>
                    <div className="flex gap-6 justify-center md:justify-end text-sm font-bold text-background/90">
                        <span className="cursor-not-allowed opacity-50 hover:text-primary transition-colors">
                            Privacy Policy
                        </span>
                        <span className="cursor-not-allowed opacity-50 hover:text-primary transition-colors">
                            Terms of Service
                        </span>
                        <Link
                            href="/about"
                            className="text-primary hover:underline decoration-2 underline-offset-4 cursor-pointer"
                        >
                            Team Off By One
                        </Link>
                    </div>
                </div>

            </div>
        </footer>
    );
}