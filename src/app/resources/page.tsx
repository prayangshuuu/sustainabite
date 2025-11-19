import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { logout } from "@/lib/auth";
import { getResources, getResourceCategories } from "@/app/actions/resource-actions";
import { BookOpen, ArrowLeft, ExternalLink } from "lucide-react";

// This is a Server Page that accepts search params (URL ?cat=Dairy)
export default async function ResourcesPage({
                                                searchParams,
                                            }: {
    searchParams: { cat?: string };
}) {
    const selectedCategory = searchParams.cat || "All";

    // Fetch data in parallel
    const [categories, resources] = await Promise.all([
        getResourceCategories(),
        getResources(selectedCategory),
    ]);

    return (
        <div className="min-h-screen bg-background font-sans">
            {/* --- NAVBAR (Simplified) --- */}
            <nav className="border-b-2 border-black bg-white p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary border-2 border-black"></div>
                    <span className="font-head font-bold text-xl tracking-tight">RESOURCES</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link href="/dashboard">
                        <Button variant="outline" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            <ArrowLeft className="w-4 h-4 mr-2"/> BACK TO DASHBOARD
                        </Button>
                    </Link>
                    <form action={async () => { "use server"; await logout(); }}>
                        <Button variant="destructive" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            LOGOUT
                        </Button>
                    </form>
                </div>
            </nav>

            <div className="container mx-auto p-4 md:p-8">

                {/* --- HEADER --- */}
                <div className="mb-8 text-center md:text-left">
                    <h1 className="text-4xl font-head font-black uppercase mb-2">Sustainability Hub</h1>
                    <p className="text-xl text-muted-foreground border-l-4 border-primary pl-4">
                        Learn how to save food, money, and the planet.
                    </p>
                </div>

                {/* --- FILTERS --- */}
                <div className="mb-8 flex flex-wrap gap-2">
                    <Link href="/resources">
                        <Button
                            variant={selectedCategory === "All" ? "default" : "outline"}
                            className={`rounded-none font-bold border-2 border-black ${selectedCategory === "All" ? "bg-black text-white" : "bg-white"}`}
                        >
                            ALL
                        </Button>
                    </Link>
                    {categories.map((cat) => (
                        <Link key={cat} href={`/resources?cat=${cat}`}>
                            <Button
                                variant={selectedCategory === cat ? "default" : "outline"}
                                className={`rounded-none font-bold border-2 border-black ${selectedCategory === cat ? "bg-primary text-black" : "bg-white"}`}
                            >
                                {cat.toUpperCase()}
                            </Button>
                        </Link>
                    ))}
                </div>

                {/* --- GRID OF RESOURCES --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resources.map((res) => (
                        <Card key={res.id} className="border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white flex flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
                            <div className="p-4 bg-gray-100 border-b-2 border-black flex justify-between items-center">
                                <Badge className="bg-white border-2 border-black text-black rounded-none font-bold">
                                    {res.type}
                                </Badge>
                                <BookOpen className="w-5 h-5 text-gray-500"/>
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <h3 className="font-head font-bold text-xl mb-2 leading-tight">{res.title}</h3>
                                <p className="text-sm text-gray-600 mb-4 flex-1">{res.description}</p>

                                <div className="mt-auto pt-4 border-t-2 border-gray-100">
                            <span className="text-xs font-bold bg-primary/20 px-2 py-1">
                                #{res.category}
                            </span>
                                    {res.url && res.url !== '#' && (
                                        <a href={res.url} target="_blank" rel="noopener noreferrer" className="float-right text-sm font-bold underline decoration-2 flex items-center">
                                            Read More <ExternalLink className="w-3 h-3 ml-1"/>
                                        </a>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}

                    {resources.length === 0 && (
                        <div className="col-span-full text-center p-12 border-2 border-dashed border-black bg-gray-50">
                            <h3 className="font-bold text-xl">No resources found for this category.</h3>
                            <Link href="/resources">
                                <Button className="mt-4 border-2 border-black rounded-none font-bold">View All</Button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}