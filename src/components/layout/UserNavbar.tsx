import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { logout } from "@/lib/auth";
import { User, LogOut, LayoutDashboard, Leaf, ScanLine } from "lucide-react";

interface UserNavbarProps {
    userName: string;
}

export function UserNavbar({ userName }: UserNavbarProps) {
    return (
        <nav className="border-b-2 border-border bg-background p-4 sticky top-0 z-50 w-full">
            <div className="container mx-auto flex justify-between items-center">

                {/* Logo & Main Nav */}
                <div className="flex items-center gap-8">
                    <Link href="/dashboard" className="flex items-center gap-2 group">
                        <div className="w-6 h-6 bg-primary border-2 border-border group-hover:bg-primary-hover transition-colors"></div>
                        <span className="font-head font-bold text-xl tracking-tight hidden md:block">SUSTAINABITE</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-6 text-sm font-bold">
                        <Link href="/dashboard" className="flex items-center gap-2 hover:text-primary transition-colors">
                            <LayoutDashboard className="w-4 h-4"/> Dashboard
                        </Link>
                        <Link href="/resources" className="flex items-center gap-2 hover:text-primary transition-colors">
                            <Leaf className="w-4 h-4"/> Resources
                        </Link>
                        <Link href="/upload" className="flex items-center gap-2 hover:text-primary transition-colors">
                            <ScanLine className="w-4 h-4"/> Scanner
                        </Link>
                    </div>
                </div>

                {/* User Actions */}
                <div className="flex items-center gap-3">
                    <Link href="/profile">
                        <Button variant="outline" size="sm" className="border-2 border-border font-bold rounded-none shadow-sm bg-background hover:bg-accent transition-all">
                            <User className="w-4 h-4 mr-2"/> <span className="hidden sm:inline">{userName}</span>
                        </Button>
                    </Link>

                    <form action={async () => { "use server"; await logout(); }}>
                        <Button variant="ghost" size="icon" className="hover:bg-destructive hover:text-destructive-foreground rounded-none border-2 border-transparent hover:border-border transition-all" title="Logout">
                            <LogOut className="w-4 h-4" />
                        </Button>
                    </form>
                </div>
            </div>
        </nav>
    );
}