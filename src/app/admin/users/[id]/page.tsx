import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getUserById, updateUserAdmin } from "@/app/actions/admin-actions";
import { ArrowLeft, Save, UserCog } from "lucide-react";

export default async function EditUserPage({ params }: { params: { id: string } }) {
    // Await the params object before using it
    const { id } = await params;
    const user = await getUserById(id);

    if (!user) return <div>User not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans p-8 flex justify-center items-center">
            <div className="w-full max-w-2xl">

                <div className="mb-6 flex justify-between items-center">
                    <Link href="/admin/users">
                        <Button variant="outline" className="border-2 border-black rounded-none font-bold bg-white shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> CANCEL
                        </Button>
                    </Link>
                    <h1 className="text-2xl font-head font-black uppercase">Edit Profile</h1>
                </div>

                <div className="border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8">
                    <div className="flex items-center gap-4 mb-6 border-b-2 border-black pb-4">
                        <div className="w-16 h-16 bg-primary border-2 border-black flex items-center justify-center">
                            <UserCog className="w-8 h-8"/>
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">{user.fullName}</h2>
                            <p className="text-gray-500">ID: {user.id}</p>
                        </div>
                    </div>

                    <form action={updateUserAdmin} className="space-y-6">
                        <input type="hidden" name="id" value={user.id} />

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="font-bold text-sm">Full Name</label>
                                <input name="fullName" defaultValue={user.fullName} className="w-full border-2 border-black p-3 rounded-none bg-gray-50 font-medium focus:ring-2 focus:ring-primary outline-none"/>
                            </div>
                            <div className="space-y-2">
                                <label className="font-bold text-sm">Email</label>
                                <input name="email" defaultValue={user.email} className="w-full border-2 border-black p-3 rounded-none bg-gray-50 font-medium focus:ring-2 focus:ring-primary outline-none"/>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="font-bold text-sm text-destructive">Role (Danger Zone)</label>
                                <select name="role" defaultValue={user.role} className="w-full border-2 border-black p-3 rounded-none bg-white font-bold">
                                    <option value="USER">User</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="font-bold text-sm">Household Size</label>
                                <input name="householdSize" type="number" defaultValue={user.householdSize} className="w-full border-2 border-black p-3 rounded-none bg-gray-50"/>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="font-bold text-sm">Budget Range</label>
                                <select name="budgetRange" defaultValue={user.budgetRange || "Medium"} className="w-full border-2 border-black p-3 rounded-none bg-white">
                                    <option value="Low">Low ($)</option>
                                    <option value="Medium">Medium ($$)</option>
                                    <option value="High">High ($$$)</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="font-bold text-sm">Dietary Pref</label>
                                <select name="dietaryPref" defaultValue={user.dietaryPref || "None"} className="w-full border-2 border-black p-3 rounded-none bg-white">
                                    <option value="None">None</option>
                                    <option value="Vegetarian">Vegetarian</option>
                                    <option value="Vegan">Vegan</option>
                                    <option value="Halal">Halal</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="font-bold text-sm">Location</label>
                            <input name="location" defaultValue={user.location || ""} className="w-full border-2 border-black p-3 rounded-none bg-gray-50 font-medium"/>
                        </div>

                        <Button className="w-full h-12 bg-black text-white border-2 border-black rounded-none font-bold uppercase hover:bg-primary hover:text-black transition-colors">
                            <Save className="mr-2 w-4 h-4"/> Save User Changes
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}