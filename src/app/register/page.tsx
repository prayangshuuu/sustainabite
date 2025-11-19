import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { registerUser } from "@/app/actions/auth-actions";
import { GuestNavbar } from "@/components/layout/GuestNavbar";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { UserPlus } from "lucide-react";

const AuthGraphic = () => (
    <div className="hidden lg:flex flex-col items-center justify-center bg-primary border-r-2 border-border p-8 text-center">
        <div className="w-24 h-24 bg-background border-2 border-border flex items-center justify-center mb-6 shadow-lg">
            <UserPlus className="w-12 h-12 text-foreground" />
        </div>
        <h2 className="font-head text-4xl font-black text-primary-foreground uppercase">Join the Mission</h2>
        <p className="text-lg text-primary-foreground/80 mt-2 font-medium">Create your account to start tracking food, saving money, and reducing waste today.</p>
    </div>
);

export default function RegisterPage() {
    return (
        <div className="min-h-screen bg-background font-sans flex flex-col text-foreground">
            <GuestNavbar />

            <main className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-4xl grid lg:grid-cols-2 border-2 border-border shadow-xl bg-card rounded-none overflow-hidden">
                    
                    {/* Graphic Side */}
                    <AuthGraphic />

                    {/* Form Side */}
                    <div className="p-8 md:p-12">
                        <div className="mb-8 text-center lg:text-left">
                            <h1 className="font-head font-bold text-3xl text-foreground">Create Account</h1>
                            <p className="text-muted-foreground">Join the Sustainabite community.</p>
                        </div>

                        <form action={registerUser} className="space-y-6">
                            <FormInput
                                label="Full Name"
                                name="fullName"
                                type="text"
                                placeholder="John Doe"
                                required
                            />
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

                            <Button size="lg" className="w-full h-14 shadow-md hover:shadow-lg transition-all font-black text-lg rounded-none uppercase tracking-wider">
                                Register
                            </Button>
                        </form>

                        <div className="mt-8 text-center text-sm font-bold text-muted-foreground">
                            <span>Already have an account? </span>
                            <Link href="/login" className="text-foreground underline decoration-2 underline-offset-4 hover:text-primary transition-colors">
                                Sign in here
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}