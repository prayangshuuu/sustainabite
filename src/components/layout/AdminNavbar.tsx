// src/components/layout/AdminNavbar.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { logout } from "@/lib/auth";
import { Shield, Users, Database, Camera, BookOpen, LogOut } from "lucide-react";

export function AdminNavbar() {
    return (
        <nav className="border-b-2 border-border bg-foreground text-background p-4 sticky top-0 z-50">
            <div className="container mx-auto flex justify-between items-center">

                <div className="flex items-center gap-8">
                    <Link href="/admin" className="flex items-center gap-2">
                        <Shield className="w-6 h-6 text-primary" />
                        <span className="font-head font-bold text-xl tracking-tight text-background">ADMIN</span>
                    </Link>

                    <div className="hidden lg:flex items-center gap-6 text-sm font-bold text-gray-300">
                        <Link href="/admin/users" className="hover:text-primary transition-colors flex items-center gap-2">
                            <Users className="w-4 h-4"/> Users
                        </Link>
                        <Link href="/admin/resources" className="hover:text-primary transition-colors flex items-center gap-2">
                            <BookOpen className="w-4 h-4"/> Content
                        </Link>
                        <Link href="/admin/foods" className="hover:text-primary transition-colors flex items-center gap-2">
                            <Database className="w-4 h-4"/> DB
                        </Link>
                        <Link href="/admin/scans" className="hover:text-primary transition-colors flex items-center gap-2">
                            <Camera className="w-4 h-4"/> Scans
                        </Link>
                    </div>
                </div>

                <form action={async () => { "use server"; await logout(); }}>
                    <Button variant="destructive" size="sm" className="border-2 border-white font-bold rounded-none shadow-none">
                        <LogOut className="w-4 h-4 mr-2" /> Logout
                    </Button>
                </form>
            </div>
        </nav>
    );
}