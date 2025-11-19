import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getUserProfile, updateProfile } from "@/app/actions/profile-actions";
import { UserNavbar } from "@/components/layout/UserNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { Save, User, ArrowLeft } from "lucide-react";

export default async function ProfilePage() {
    const user = await getUserProfile();
    if (!user) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <UserNavbar userName={user.fullName} />

            <main className="container mx-auto p-4 md:p-8 flex-1 flex justify-center">
                <div className="w-full max-w-2xl">
                    <div className="mb-6">
                        <Link href="/dashboard">
                            <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-card shadow-sm mb-4">
                                <ArrowLeft className="mr-2 w-4 h-4"/> Back to Dashboard
                            </Button>
                        </Link>
                        <h1 className="text-3xl font-head font-black uppercase text-foreground">User Settings</h1>
                    </div>

                    <div className="border-2 border-border bg-card shadow-[8px_8px_0px_0px_var(--border)] rounded-none overflow-hidden">
                        <div className="bg-primary border-b-2 border-border p-8 text-center">
                            <div className="w-24 h-24 bg-background border-2 border-border mx-auto mb-4 flex items-center justify-center shadow-sm text-foreground">
                                <User className="w-12 h-12"/>
                            </div>
                            <h1 className="font-head font-black text-3xl uppercase text-primary-foreground tracking-tight">{user.fullName}</h1>
                            <p className="font-bold opacity-80 text-primary-foreground">{user.email}</p>
                            <div className="mt-3 inline-block bg-foreground text-background px-3 py-1 text-xs font-bold uppercase border-2 border-background">
                                {user.role} Account
                            </div>
                        </div>

                        <div className="p-8">
                            <form action={updateProfile} className="space-y-6">

                                <FormInput label="Full Name" name="fullName" defaultValue={user.fullName} required />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput label="Household Size" name="householdSize" type="number" min="1" defaultValue={user.householdSize} required />
                                    <FormInput label="Location" name="location" defaultValue={user.location || ""} placeholder="City, Country" />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="font-bold text-sm uppercase tracking-wide text-foreground">Dietary Preference</label>
                                        <select name="dietaryPref" defaultValue={user.dietaryPref || "None"} className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary text-foreground">
                                            <option value="None">None</option>
                                            <option value="Vegetarian">Vegetarian</option>
                                            <option value="Vegan">Vegan</option>
                                            <option value="Halal">Halal</option>
                                            <option value="Kosher">Kosher</option>
                                            <option value="Gluten-Free">Gluten-Free</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="font-bold text-sm uppercase tracking-wide text-foreground">Budget Range</label>
                                        <select name="budgetRange" defaultValue={user.budgetRange || "Medium"} className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary text-foreground">
                                            <option value="Low">Low ($)</option>
                                            <option value="Medium">Medium ($$)</option>
                                            <option value="High">High ($$$)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-6 border-t-2 border-border">
                                    <Button className="w-full h-14 text-lg bg-foreground text-background border-2 border-border shadow-md hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all font-black rounded-none uppercase tracking-wider">
                                        <Save className="mr-2 w-5 h-5"/> Save Changes
                                    </Button>
                                </div>

                            </form>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}