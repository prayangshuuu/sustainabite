// src/components/layout/AdminNav.tsx
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, Image, BookText, Wheat, BookOpen, List, Handshake, Settings, UploadCloud } from 'lucide-react';

const navItems = [
    { href: '/admin', label: 'Dashboard', icon: <Home className="w-4 h-4" /> },
    { href: '/admin/users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { href: '/admin/inventory', label: 'Inventory', icon: <List className="w-4 h-4" /> },
    { href: '/admin/community', label: 'Community', icon: <Handshake className="w-4 h-4" /> },
    { href: '/admin/uploads', label: 'Uploads', icon: <UploadCloud className="w-4 h-4" /> },
    { href: '/admin/scans', label: 'Scans', icon: <Image className="w-4 h-4" /> },
    { href: '/admin/logs', label: 'Logs', icon: <BookText className="w-4 h-4" /> },
    { href: '/admin/foods', label: 'Foods', icon: <Wheat className="w-4 h-4" /> },
    { href: '/admin/resources', label: 'Resources', icon: <BookOpen className="w-4 h-4" /> },
    { href: '/admin/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

export function AdminNav() {
    const pathname = usePathname();

    return (
        <div className="bg-card border-2 border-border p-2 mb-8 shadow-md rounded-none">
            <div className="flex flex-wrap items-center gap-2">
                {navItems.map(item => {
                    const isActive = pathname.startsWith(item.href) && (item.href !== '/admin' || pathname === '/admin');
                    return (
                        <Link key={item.href} href={item.href}>
                            <button 
                                className={`
                                    flex items-center gap-2 px-4 py-2 border-2 border-border rounded-none font-bold text-sm transition-all
                                    ${isActive 
                                        ? 'bg-primary text-primary-foreground shadow-sm' 
                                        : 'bg-background text-foreground hover:bg-muted'
                                    }
                                `}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </button>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}