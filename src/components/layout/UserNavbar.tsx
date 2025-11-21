// src/components/layout/UserNavbar.tsx
"use client"; 

import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { logout } from "@/app/actions/auth-actions";
import { User, LogOut, LayoutDashboard, Leaf, ScanLine, Handshake, PackageCheck, Share2, UploadCloud } from "lucide-react";

interface UserNavbarProps {
    userName: string;
}

export function UserNavbar({ userName }: UserNavbarProps) {
    return (
        <header className="border-b-2 border-border bg-card sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <Link href="/dashboard" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary border-2 border-border shadow-sm"></div>
                        <span className="text-xl font-head font-bold tracking-tight text-foreground">SUSTAINABITE</span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-4 font-bold text-sm">
                        <Link href="/dashboard" className="flex items-center gap-2 hover:text-primary transition-colors"><LayoutDashboard className="w-4 h-4" /> Dashboard</Link>
                        <Link href="/share" className="flex items-center gap-2 hover:text-primary transition-colors"><Share2 className="w-4 h-4" /> Share</Link>
                        <Link href="/share/explore" className="flex items-center gap-2 hover:text-primary transition-colors"><Handshake className="w-4 h-4" /> Explore</Link>
                        <Link href="/share/claims" className="flex items-center gap-2 hover:text-primary transition-colors"><PackageCheck className="w-4 h-4" /> My Claims</Link>
                        <Link href="/upload" className="flex items-center gap-2 hover:text-primary transition-colors"><UploadCloud className="w-4 h-4" /> Scan Foods</Link>
                        <Link href="/resources" className="flex items-center gap-2 hover:text-primary transition-colors"><Leaf className="w-4 h-4" /> Resources</Link>
                        <Link href="/scanner" className="flex items-center gap-2 hover:text-primary transition-colors"><ScanLine className="w-4 h-4" /> Scanner</Link>
                    </nav>
                </div>

                <div className="flex items-center gap-6">
                    <Link href="/profile" className="flex items-center gap-2 font-bold text-sm hover:text-primary transition-colors">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span>{userName}</span>
                    </Link>
                    <form action={logout}>
                        <Button variant="secondary" className="border-2 border-border shadow-sm rounded-none font-bold">
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </form>
                </div>
            </div>
        </header>
    );
}