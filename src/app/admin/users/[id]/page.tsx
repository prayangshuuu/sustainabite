import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getUserById, updateUserByAdmin } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { Footer } from "@/components/layout/Footer";
import { FormInput } from "@/components/ui/FormInput";
import { ArrowLeft, Save, UserCog } from "lucide-react";

export default async function EditUserPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const user = await getUserById(id);

    if (!user) return <div>User not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1 flex justify-center items-center">
                <div className="w-full max-w-3xl">

                    <div className="mb-6 flex justify-between items-center">
                        <Link href="/admin/users">
                            <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-card shadow-sm">
                                <ArrowLeft className="mr-2 w-4 h-4"/> Cancel
                            </Button>
                        </Link>
                        <h1 className="text-2xl font-head font-black uppercase text-foreground">Edit Profile</h1>
                    </div>

                    <div className="border-2 border-border bg-card shadow-xl p-8 rounded-none">
                        <div className="flex items-center gap-4 mb-8 border-b-2 border-border pb-6">
                            <div className="w-16 h-16 bg-primary border-2 border-border flex items-center justify-center text-primary-foreground">
                                <UserCog className="w-8 h-8"/>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-foreground">{user.fullName}</h2>
                                <p className="text-muted-foreground font-mono text-xs">ID: {user.id}</p>
                            </div>
                        </div>

                        <form action={updateUserByAdmin} className="space-y-6">
                            <input type="hidden" name="id" value={user.id} />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput label="Full Name" name="fullName" defaultValue={user.fullName} required />
                                <FormInput label="Email" name="email" defaultValue={user.email} required />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="font-bold text-sm text-destructive uppercase tracking-wide">Role</label>
                                    <select name="role" defaultValue={user.role} className="w-full h-12 px-4 border-2 border-border rounded-none bg-background font-bold focus:ring-2 focus:ring-primary">
                                        <option value="USER">User</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>
                                <FormInput label="Household Size" name="householdSize" type="number" defaultValue={user.householdSize} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="font-bold text-sm uppercase tracking-wide text-foreground">Budget Range</label>
                                    <select name="budgetRange" defaultValue={user.budgetRange || "Medium"} className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary">
                                        <option value="Low">Low ($)</option>
                                        <option value="Medium">Medium ($$)</option>
                                        <option value="High">High ($$$)</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="font-bold text-sm uppercase tracking-wide text-foreground">Dietary Pref</label>
                                    <select name="dietaryPref" defaultValue={user.dietaryPref || "None"} className="w-full h-12 px-4 border-2 border-border rounded-none bg-background focus:ring-2 focus:ring-primary">
                                        <option value="None">None</option>
                                        <option value="Vegetarian">Vegetarian</option>
                                        <option value="Vegan">Vegan</option>
                                        <option value="Halal">Halal</option>
                                    </select>
                                </div>
                            </div>

                            <FormInput label="Location" name="location" defaultValue={user.location || ""} />

                            <Button className="w-full h-14 bg-foreground text-background border-2 border-border rounded-none font-black uppercase hover:bg-primary hover:text-primary-foreground transition-colors shadow-md mt-4 text-lg tracking-widest">
                                <Save className="mr-2 w-5 h-5"/> Save Changes
                            </Button>
                        </form>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}