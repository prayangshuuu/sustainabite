// src/components/layout/AdminNavbar.tsx
"use client";

import Link from 'next/link';
import { Button } from '@/components/retroui/Button';
import { User, Shield, LogOut } from 'lucide-react';
import { logout } from '@/app/actions/auth-actions';

interface AdminNavbarProps {
    adminName?: string;
}

export function AdminNavbar({ adminName = 'Admin' }: AdminNavbarProps) {
    return (
        <header className="border-b-2 border-border bg-card sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-destructive border-2 border-border shadow-sm flex items-center justify-center">
                        <Shield className="w-5 h-5 text-destructive-foreground" />
                    </div>
                    <Link href="/admin">
                        <span className="text-xl font-head font-bold tracking-tight text-foreground">SUSTAINABITE ADMIN</span>
                    </Link>
                </div>

                <div className="flex items-center gap-6">
                    <Link href="/profile" className="flex items-center gap-2 font-bold text-sm hover:text-primary transition-colors">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span>{adminName}</span>
                    </Link>
                    <form action={logout}>
                        <Button variant="outline" className="border-2 border-destructive text-destructive shadow-sm rounded-none font-bold hover:bg-destructive hover:text-destructive-foreground">
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </form>
                </div>
            </div>
        </header>
    );
}