import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { ArrowRight, Leaf, Wallet, ListChecks, BarChart, Zap, Shield } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getUserData } from "@/app/actions/dashboard-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { GuestNavbar } from "@/components/layout/GuestNavbar";
import { Footer } from "@/components/layout/Footer";

export const dynamic = 'force-dynamic';

const FeatureCard = ({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) => (
    <Card className="border-2 border-border shadow-lg rounded-none bg-card p-0 overflow-hidden text-left h-full flex flex-col">
        <div className="p-6 border-b-2 border-border flex items-center gap-4">
            <div className="w-12 h-12 bg-primary border-2 border-border flex items-center justify-center flex-shrink-0">
                {icon}
            </div>
            <h3 className="font-head text-2xl font-bold text-foreground">{title}</h3>
        </div>
        <div className="p-6 flex-1">
            <p className="font-medium text-muted-foreground">{children}</p>
        </div>
    </Card>
);

export default async function Home() {
    const session = await getSession();
    const userData = session ? await getUserData() : null;

    return (
        <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
            {userData?.user ? <UserNavbar userName={userData.user.fullName} /> : <GuestNavbar />}

            <main className="flex-1">
                {/* --- HERO SECTION --- */}
                <section className="container mx-auto px-4 py-24 md:py-32 flex flex-col items-center text-center space-y-8">
                    <Badge className="bg-accent text-accent-foreground border-2 border-border rounded-none px-4 py-1 text-sm font-bold shadow-sm mb-4">
                        🚀 Team Off By One
                    </Badge>

                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-head font-black uppercase leading-[0.9] tracking-tighter">
                        Stop Wasting <br/>
                        <span className="text-primary bg-foreground px-2 inline-block transform -rotate-1 shadow-sm">Food.</span> Save <br/>
                        <span className="underline decoration-4 underline-offset-8 decoration-primary">Money.</span>
                    </h1>

                    <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl font-medium">
                        The retro-futuristic inventory tracker that helps your household eat smarter,
                        waste less, and contribute to a sustainable planet.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Link href="/register">
                            <Button size="lg" className="h-14 px-8 text-lg shadow-md hover:shadow-lg transition-all font-black rounded-none uppercase">
                                Start Tracking Now
                            </Button>
                        </Link>
                        <Link href="#features">
                            <Button size="lg" variant="secondary" className="h-14 px-8 text-lg shadow-md hover:shadow-lg transition-all font-black rounded-none uppercase">
                                Learn More <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </Link>
                    </div>
                </section>

                {/* --- FEATURES SECTION --- */}
                <section id="features" className="border-t-2 border-border bg-muted/10 py-20">
                    <div className="container mx-auto px-4">
                        <div className="mb-16 text-center">
                            <h2 className="text-4xl md:text-5xl font-head font-black uppercase mb-4">Why Sustainabite?</h2>
                            <p className="text-lg text-muted-foreground font-medium max-w-2xl mx-auto">Smart tools for the modern eco-warrior, built with a retro-futuristic charm.</p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            <FeatureCard icon={<ListChecks className="w-6 h-6 text-primary-foreground" />} title="Inventory Tracking">
                                Log your groceries in seconds. Know exactly what you have at home before you buy more.
                            </FeatureCard>
                            <FeatureCard icon={<Leaf className="w-6 h-6 text-primary-foreground" />} title="Reduce Waste">
                                Get alerts before food expires. Turn potential waste into delicious meals with our tips.
                            </FeatureCard>
                            <FeatureCard icon={<Wallet className="w-6 h-6 text-primary-foreground" />} title="Smart Budgeting">
                                Track your spending habits. Save money by using what you already have efficiently.
                            </FeatureCard>
                            <FeatureCard icon={<BarChart className="w-6 h-6 text-primary-foreground" />} title="Impact Analytics">
                                Visualize your progress with beautiful charts. See how much food, money, and CO2 you've saved.
                            </FeatureCard>
                            <FeatureCard icon={<Zap className="w-6 h-6 text-primary-foreground" />} title="Quick Add">
                                Use our AI-powered scanner or quick-add buttons to log items in a flash.
                            </FeatureCard>
                            <FeatureCard icon={<Shield className="w-6 h-6 text-primary-foreground" />} title="Secure & Private">
                                Your data is yours. We use secure, modern authentication to keep your household's data safe.
                            </FeatureCard>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}