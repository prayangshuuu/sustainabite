import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { getResources, getResourceCategories } from "@/app/actions/resource-actions";
import { getUserData } from "@/app/actions/dashboard-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { BookOpen, ExternalLink, Filter } from "lucide-react";

export default async function ResourcesPage({
    searchParams,
}: {
    searchParams: { cat?: string | string[] };
}) {
    // The error occurs because `searchParams` is a Promise with Turbopack.
    // We must `await` it before accessing its properties.
    const resolvedParams = await searchParams;
    const cat = resolvedParams.cat;

    const getSingleCategory = (category: string | string[] | undefined): string => {
        if (Array.isArray(category)) {
            return category[0] || "All";
        }
        return category || "All";
    };

    const selectedCategory = getSingleCategory(cat);

    // Fetch data in parallel
    const [categories, resources, userData] = await Promise.all([
        getResourceCategories(),
        getResources(selectedCategory),
        getUserData(),
    ]);

    if (!userData?.user) return <div>Loading...</div>;

    const isCategorySelected = (category: string) => {
        return selectedCategory.toLowerCase() === category.toLowerCase();
    };

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={userData.user.fullName} />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader title="Sustainability Hub" subtitle="Learn how to save food, money, and the planet." />

                <div className="mb-8 bg-card border-2 border-border p-4 shadow-md rounded-none">
                    <div className="flex items-center gap-2 mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                        <Filter className="w-4 h-4"/> Filter by Category
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/resources">
                            <Button
                                variant={isCategorySelected("All") ? "default" : "outline"}
                                className={`rounded-none font-bold border-2 border-border shadow-sm ${isCategorySelected("All") ? "bg-foreground text-background" : "bg-background text-foreground"}`}
                            >
                                ALL
                            </Button>
                        </Link>
                        {categories.map((c) => (
                            <Link key={c} href={`/resources?cat=${encodeURIComponent(c)}`}>
                                <Button
                                    variant={isCategorySelected(c) ? "default" : "outline"}
                                    className={`rounded-none font-bold border-2 border-border shadow-sm ${isCategorySelected(c) ? "bg-primary text-primary-foreground" : "bg-background text-foreground"}`}
                                >
                                    {c.toUpperCase()}
                                </Button>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resources.map((res) => (
                        <Card key={res.id} className="border-2 border-border shadow-[6px_6px_0px_0px_var(--border)] rounded-none bg-card flex flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_var(--border)]">
                            <div className="p-4 bg-muted/10 border-b-2 border-border flex justify-between items-center">
                                <Badge className="bg-background border-2 border-border text-foreground rounded-none font-bold px-2 py-0.5 uppercase text-xs">
                                    {res.type}
                                </Badge>
                                <BookOpen className="w-5 h-5 text-muted-foreground"/>
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <h3 className="font-head font-bold text-xl mb-2 leading-tight text-foreground">{res.title}</h3>
                                <p className="text-sm text-muted-foreground mb-6 flex-1 leading-relaxed">{res.description}</p>

                                <div className="mt-auto pt-4 border-t-2 border-border/50 flex justify-between items-center">
                                    <span className="text-[10px] font-bold bg-primary/20 px-2 py-1 text-primary uppercase tracking-wider border border-primary/30">
                                        {res.category}
                                    </span>
                                    {res.url && res.url !== '#' && (
                                        <a href={res.url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold underline decoration-2 flex items-center hover:text-primary text-foreground">
                                            Read More <ExternalLink className="w-3 h-3 ml-1"/>
                                        </a>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}

                    {resources.length === 0 && (
                        <div className="col-span-full text-center p-12 border-2 border-dashed border-muted bg-card">
                            <h3 className="font-bold text-xl text-foreground">No resources found for this category.</h3>
                            <Link href="/resources">
                                <Button className="mt-4 border-2 border-border rounded-none font-bold bg-background text-foreground">View All</Button>
                            </Link>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}
