import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { loginUser } from "@/app/actions/auth-actions";
import { GuestNavbar } from "@/components/layout/GuestNavbar";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { AuthCardHeader } from "@/components/ui/AuthCardHeader";

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-background font-sans flex flex-col text-foreground">
            <GuestNavbar />

            <main className="flex-1 flex items-center justify-center p-4 py-12">
                <Card className="w-full max-w-md border-2 border-border shadow-xl rounded-none bg-card p-0 overflow-hidden">

                    {/* Header - Primary Color */}
                    <AuthCardHeader
                        title="Welcome Back"
                        subtitle="Access your inventory & track impact."
                        className="bg-primary text-primary-foreground"
                    />

                    <div className="p-8">
                        <form action={loginUser} className="space-y-6">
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

                            <Button className="w-full h-14 bg-foreground text-background border-2 border-border shadow-[4px_4px_0px_0px_var(--border)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all font-black text-lg rounded-none uppercase tracking-wider">
                                Sign In
                            </Button>
                        </form>

                        <div className="mt-8 text-center text-sm font-bold text-muted-foreground">
                            <span>Don't have an account? </span>
                            <Link href="/register" className="text-foreground underline decoration-2 underline-offset-4 hover:text-primary transition-colors">
                                Register here
                            </Link>
                        </div>
                    </div>
                </Card>
            </main>

            <Footer />
        </div>
    );
}