// src/app/login/page.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { loginUser } from "@/app/actions/auth-actions";
import { GuestNavbar } from "@/components/layout/GuestNavbar";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { LogIn, Loader } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const AuthGraphic = () => (
    <div className="hidden lg:flex flex-col items-center justify-center bg-primary border-r-2 border-border p-8 text-center">
        <div className="w-24 h-24 bg-background border-2 border-border flex items-center justify-center mb-6 shadow-lg">
            <LogIn className="w-12 h-12 text-foreground" />
        </div>
        <h2 className="font-head text-4xl font-black text-primary-foreground uppercase">Welcome Back</h2>
        <p className="text-lg text-primary-foreground/80 mt-2 font-medium">Access your inventory, track your impact, and continue your mission to save food.</p>
    </div>
);

export default function LoginPage() {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const handleSubmit = (formData: FormData) => {
        startTransition(async () => {
            const result = await loginUser(formData);
            if (result.success) {
                toast.success("Login Successful", { description: "Welcome back!" });
                // On success, redirect to the dashboard
                router.push('/dashboard');
            } else {
                toast.error("Login Failed", {
                    description: result.error || "An unknown error occurred.",
                });
            }
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col text-foreground">
            <GuestNavbar />

            <main className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-4xl grid lg:grid-cols-2 border-2 border-border shadow-xl bg-card rounded-none overflow-hidden">
                    
                    <AuthGraphic />

                    <div className="p-8 md:p-12">
                        <div className="mb-8 text-center lg:text-left">
                            <h1 className="font-head font-bold text-3xl text-foreground">Sign In</h1>
                            <p className="text-muted-foreground">Enter your credentials to continue.</p>
                        </div>

                        <form action={handleSubmit} className="space-y-6">
                            <FormInput
                                label="Email Address"
                                name="email"
                                type="email"
                                placeholder="name@example.com"
                                required
                            />

                            <FormInput
                                label="Password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                required
                            />

                            <Button 
                                size="lg" 
                                className="w-full h-14 shadow-md hover:shadow-lg transition-all font-black text-lg rounded-none uppercase tracking-wider"
                                disabled={isPending}
                            >
                                {isPending ? <Loader className="w-6 h-6 animate-spin" /> : 'Sign In'}
                            </Button>
                        </form>

                        <div className="mt-8 text-center text-sm font-bold text-muted-foreground">
                            <span>Don't have an account? </span>
                            <Link href="/register" className="text-foreground underline decoration-2 underline-offset-4 hover:text-primary transition-colors">
                                Register here
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}