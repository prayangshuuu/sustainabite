import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { getUserProfile, updateProfile } from "@/app/actions/profile-actions";
import { logout } from "@/lib/auth";
import { ArrowLeft, Save, User, MapPin, Wallet, Users } from "lucide-react";

export default async function ProfilePage() {
    const user = await getUserProfile();
    if (!user) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-background font-sans">
            {/* --- NAVBAR --- */}
            <nav className="border-b-2 border-black bg-white p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary border-2 border-black"></div>
                    <span className="font-head font-bold text-xl tracking-tight">MY PROFILE</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link href="/dashboard">
                        <Button variant="outline" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            <ArrowLeft className="w-4 h-4 mr-2"/> DASHBOARD
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto p-4 md:p-8 flex justify-center">

                <Card className="w-full max-w-2xl border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white overflow-hidden">
                    <div className="bg-primary border-b-2 border-black p-6 text-center">
                        <div className="w-24 h-24 bg-white border-2 border-black mx-auto mb-4 flex items-center justify-center shadow-sm">
                            <User className="w-12 h-12"/>
                        </div>
                        <h1 className="font-head font-black text-3xl uppercase">{user.fullName}</h1>
                        <p className="font-bold opacity-75">{user.email}</p>
                        <div className="mt-2 inline-block bg-black text-white px-3 py-1 text-xs font-bold uppercase">
                            {user.role} Account
                        </div>
                    </div>

                    <div className="p-8">
                        <form action={updateProfile} className="space-y-6">

                            {/* Full Name */}
                            <div className="space-y-2">
                                <label className="font-bold text-sm flex items-center gap-2">
                                    <User className="w-4 h-4"/> Full Name
                                </label>
                                <input
                                    name="fullName"
                                    defaultValue={user.fullName}
                                    required
                                    className="w-full h-12 px-3 border-2 border-black rounded-none focus:outline-none focus:ring-2 focus:ring-primary bg-gray-50"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Household Size */}
                                <div className="space-y-2">
                                    <label className="font-bold text-sm flex items-center gap-2">
                                        <Users className="w-4 h-4"/> Household Size
                                    </label>
                                    <input
                                        name="householdSize"
                                        type="number"
                                        min="1"
                                        defaultValue={user.householdSize}
                                        required
                                        className="w-full h-12 px-3 border-2 border-black rounded-none focus:outline-none focus:ring-2 focus:ring-primary bg-gray-50"
                                    />
                                </div>

                                {/* Location */}
                                <div className="space-y-2">
                                    <label className="font-bold text-sm flex items-center gap-2">
                                        <MapPin className="w-4 h-4"/> Location
                                    </label>
                                    <input
                                        name="location"
                                        defaultValue={user.location || ""}
                                        placeholder="City, Country"
                                        className="w-full h-12 px-3 border-2 border-black rounded-none focus:outline-none focus:ring-2 focus:ring-primary bg-gray-50"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Dietary Preferences */}
                                <div className="space-y-2">
                                    <label className="font-bold text-sm">Dietary Preference</label>
                                    <select
                                        name="dietaryPref"
                                        defaultValue={user.dietaryPref || "None"}
                                        className="w-full h-12 px-3 border-2 border-black rounded-none focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                                    >
                                        <option value="None">None</option>
                                        <option value="Vegetarian">Vegetarian</option>
                                        <option value="Vegan">Vegan</option>
                                        <option value="Halal">Halal</option>
                                        <option value="Kosher">Kosher</option>
                                        <option value="Gluten-Free">Gluten-Free</option>
                                    </select>
                                </div>

                                {/* Budget Range */}
                                <div className="space-y-2">
                                    <label className="font-bold text-sm flex items-center gap-2">
                                        <Wallet className="w-4 h-4"/> Budget Range
                                    </label>
                                    <select
                                        name="budgetRange"
                                        defaultValue={user.budgetRange || "Medium"}
                                        className="w-full h-12 px-3 border-2 border-black rounded-none focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                                    >
                                        <option value="Low">Low ($)</option>
                                        <option value="Medium">Medium ($$)</option>
                                        <option value="High">High ($$$)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-6 border-t-2 border-gray-200">
                                <Button className="w-full h-14 text-lg bg-black text-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all font-bold rounded-none uppercase">
                                    <Save className="mr-2 w-5 h-5"/> Save Changes
                                </Button>
                            </div>

                        </form>
                    </div>
                </Card>
            </div>
        </div>
    );
}