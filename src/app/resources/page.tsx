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

const ResourceCard = ({ resource }: { resource: Awaited<ReturnType<typeof getResources>>[0] }) => (
    <Card className="border-2 border-border shadow-lg rounded-none bg-card flex flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl h-full">
        <div className="p-4 bg-muted/10 border-b-2 border-border flex justify-between items-center">
            <Badge className="bg-background border-2 border-border text-foreground rounded-none font-bold px-2 py-0.5 uppercase text-xs">
                {resource.type}
            </Badge>
            <BookOpen className="w-5 h-5 text-muted-foreground"/>
        </div>
        <div className="p-6 flex-1 flex flex-col">
            <h3 className="font-head font-bold text-xl mb-2 leading-tight text-foreground">{resource.title}</h3>
            <p className="text-sm text-muted-foreground mb-6 flex-1 leading-relaxed">{resource.description}</p>

            <div className="mt-auto pt-4 border-t-2 border-border/50 flex justify-between items-center">
                {/* THE FIX: Changed text-primary to text-primary-foreground for high contrast */}
                <span className="text-[10px] font-bold bg-primary/20 px-2 py-1 text-primary-foreground uppercase tracking-wider border border-primary/30">
                    {resource.category}
                </span>
                {resource.url && resource.url !== '#' && (
                    <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold underline decoration-2 flex items-center hover:text-primary text-foreground">
                        Read More <ExternalLink className="w-3 h-3 ml-1"/>
                    </a>
                )}
            </div>
        </div>
    </Card>
);

export default async function ResourcesPage({
    searchParams,
}: {
    searchParams: { cat?: string | string[] };
}) {
    const { cat } = await searchParams;
    const getSingleCategory = (category: string | string[] | undefined): string => Array.isArray(category) ? category[0] || "All" : category || "All";
    const selectedCategory = getSingleCategory(cat);

    const [categories, resources, userData] = await Promise.all([
        getResourceCategories(),
        getResources(selectedCategory),
        getUserData(),
    ]);

    if (!userData?.user) return <div>Loading...</div>;

    const isCategorySelected = (category: string) => selectedCategory.toLowerCase() === category.toLowerCase();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={userData.user.fullName} />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader title="Sustainability Hub" subtitle="Learn how to save food, money, and the planet." />

                {/* --- FILTERS --- */}
                <div className="mb-12 bg-card border-2 border-border p-4 shadow-md rounded-none">
                    <div className="flex items-center gap-2 mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                        <Filter className="w-4 h-4"/> Filter by Category
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/resources">
                            <Button
                                variant={isCategorySelected("All") ? "default" : "secondary"}
                                className="rounded-none font-bold border-2 border-border shadow-sm"
                            >
                                ALL
                            </Button>
                        </Link>
                        {categories.map((c) => (
                            <Link key={c} href={`/resources?cat=${encodeURIComponent(c)}`}>
                                <Button
                                    variant={isCategorySelected(c) ? "default" : "outline"}
                                    className="rounded-none font-bold border-2 border-border shadow-sm"
                                >
                                    {c.toUpperCase()}
                                </Button>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* --- GRID OF RESOURCES --- */}
                {resources.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {resources.map((res) => (
                            <ResourceCard key={res.id} resource={res} />
                        ))}
                    </div>
                ) : (
                    <div className="col-span-full text-center p-12 border-2 border-dashed border-muted bg-card rounded-none">
                        <h3 className="font-bold text-xl text-foreground">No resources found for this category.</h3>
                        <p className="text-muted-foreground mt-2">Try selecting another category or view all resources.</p>
                        <Link href="/resources">
                            <Button className="mt-6 border-2 border-border rounded-none font-bold shadow-md">View All Resources</Button>
                        </Link>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}