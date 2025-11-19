import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card"; // <--- Only importing Card now
import { Badge } from "@/components/retroui/Badge";
import { ArrowRight, Leaf, Wallet, ListChecks } from "lucide-react";

export default function Home() {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
            {/* --- NAVBAR --- */}
            <header className="border-b-2 border-border bg-white">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary border-2 border-black shadow-sm"></div>
                        <span className="text-xl font-head font-bold tracking-tight">SUSTAINABITE</span>
                    </div>

                    <nav className="hidden md:flex items-center gap-6 font-bold text-sm">
                        <Link href="#features" className="hover:underline underline-offset-4 decoration-2">FEATURES</Link>
                        <Link href="#about" className="hover:underline underline-offset-4 decoration-2">ABOUT</Link>
                    </nav>

                    <div className="flex items-center gap-4">
                        <Link href="/login">
                            <Button variant="outline" className="border-2 border-black shadow-sm hover:shadow-md transition-all font-bold rounded-none">
                                LOGIN
                            </Button>
                        </Link>
                        <Link href="/register">
                            <Button className="bg-primary text-black border-2 border-black shadow-sm hover:shadow-md transition-all font-bold rounded-none hover:bg-primary-hover">
                                GET STARTED
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* --- HERO SECTION --- */}
            <main className="flex-1">
                <section className="container mx-auto px-4 py-24 md:py-32 flex flex-col items-center text-center space-y-8">
                    <Badge className="bg-accent text-black border-2 border-black rounded-none px-4 py-1 text-sm font-bold shadow-sm mb-4">
                        🚀 INNOVATEX HACKATHON 2025 FINALIST
                    </Badge>

                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-head font-black uppercase leading-[0.9] tracking-tighter">
                        Stop Wasting <br/>
                        <span className="text-primary bg-black px-2 text-white inline-block transform -rotate-1">Food.</span> Save <br/>
                        <span className="underline decoration-4 underline-offset-8 decoration-primary">Money.</span>
                    </h1>

                    <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl font-medium border-l-4 border-primary pl-6 text-left md:text-center md:border-l-0 md:pl-0 mx-auto">
                        The retro-futuristic inventory tracker that helps your household eat smarter,
                        waste less, and contribute to a sustainable planet.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Link href="/register">
                            <Button className="h-14 px-8 text-lg bg-primary text-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all font-black rounded-none uppercase">
                                Start Tracking Now
                            </Button>
                        </Link>
                        <Link href="#features">
                            <Button variant="secondary" className="h-14 px-8 text-lg bg-white text-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all font-black rounded-none uppercase">
                                Learn More <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </Link>
                    </div>
                </section>

                {/* --- FEATURES SECTION --- */}
                <section id="features" className="border-t-2 border-black bg-accent/20 py-20">
                    <div className="container mx-auto px-4">
                        <div className="mb-12 text-center">
                            <h2 className="text-4xl font-head font-black uppercase mb-4">Why Sustainabite?</h2>
                            <p className="text-lg text-muted-foreground font-medium">Smart tools for the modern eco-warrior.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {/* Feature 1 */}
                            <Card className="border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white p-0 overflow-hidden">
                                <div className="p-6 border-b-2 border-black">
                                    <div className="w-12 h-12 bg-primary border-2 border-black flex items-center justify-center mb-4 shadow-sm">
                                        <ListChecks className="w-6 h-6 text-black" />
                                    </div>
                                    <h3 className="font-head text-2xl font-bold">Inventory Tracking</h3>
                                </div>
                                <div className="p-6">
                                    <p className="font-medium text-muted-foreground">
                                        Log your groceries in seconds. Know exactly what you have at home before you buy more.
                                    </p>
                                </div>
                            </Card>

                            {/* Feature 2 */}
                            <Card className="border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white p-0 overflow-hidden">
                                <div className="p-6 border-b-2 border-black">
                                    <div className="w-12 h-12 bg-destructive border-2 border-black flex items-center justify-center mb-4 shadow-sm">
                                        <Leaf className="w-6 h-6 text-white" />
                                    </div>
                                    <h3 className="font-head text-2xl font-bold">Reduce Waste</h3>
                                </div>
                                <div className="p-6">
                                    <p className="font-medium text-muted-foreground">
                                        Get alerts before food expires. Turn potential waste into delicious meals with our tips.
                                    </p>
                                </div>
                            </Card>

                            {/* Feature 3 */}
                            <Card className="border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white p-0 overflow-hidden">
                                <div className="p-6 border-b-2 border-black">
                                    <div className="w-12 h-12 bg-blue-400 border-2 border-black flex items-center justify-center mb-4 shadow-sm">
                                        <Wallet className="w-6 h-6 text-black" />
                                    </div>
                                    <h3 className="font-head text-2xl font-bold">Smart Budgeting</h3>
                                </div>
                                <div className="p-6">
                                    <p className="font-medium text-muted-foreground">
                                        Track your spending habits. Save money by using what you already have efficiently.
                                    </p>
                                </div>
                            </Card>
                        </div>
                    </div>
                </section>
            </main>

            {/* --- FOOTER --- */}
            <footer className="border-t-2 border-black bg-black text-white py-12">
                <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-center md:text-left">
                        <h3 className="font-head text-2xl font-bold text-primary">SUSTAINABITE</h3>
                        <p className="text-sm text-gray-400 mt-2">Built by Team Off By One</p>
                    </div>

                    <div className="text-right">
                        <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">InnovateX Hackathon 2025</p>
                        <p className="text-sm text-gray-300">SDG 2: Zero Hunger & SDG 12: Responsible Consumption</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}