import Link from "next/link";
import { Button } from "@/components/retroui/Button";

export function GuestNavbar() {
    return (
        <nav className="border-b-2 border-border bg-background p-4 sticky top-0 z-50 w-full">
            <div className="container mx-auto flex justify-between items-center">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-primary border-2 border-border shadow-[2px_2px_0px_0px_var(--border)] group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:shadow-none transition-all"></div>
                    <span className="font-head font-bold text-2xl tracking-tighter text-foreground">SUSTAINABITE</span>
                </Link>

                <div className="flex items-center gap-4">
                    <Link href="/login">
                        <Button variant="outline" size="sm" className="border-2 border-border font-bold rounded-none shadow-sm hover:shadow-none transition-all bg-background text-foreground">
                            Log In
                        </Button>
                    </Link>
                    <Link href="/register">
                        <Button size="sm" className="border-2 border-border bg-foreground text-background font-bold rounded-none shadow-sm hover:shadow-none hover:bg-primary hover:text-foreground transition-all">
                            Get Started
                        </Button>
                    </Link>
                </div>
            </div>
        </nav>
    );
}