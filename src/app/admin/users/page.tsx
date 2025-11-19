import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getAllUsers, deleteUser } from "@/app/actions/admin-actions";
import { ArrowLeft, Trash2, Shield, Edit, UserCog } from "lucide-react";
import { logout } from "@/lib/auth";

export default async function AdminUsersPage() {
    const users = await getAllUsers();

    return (
        <div className="min-h-screen bg-background font-sans">
            {/* NAVBAR */}
            <nav className="border-b-2 border-black bg-white p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <Link href="/admin">
                        <Button variant="outline" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            <ArrowLeft className="w-4 h-4 mr-2"/> ADMIN HOME
                        </Button>
                    </Link>
                </div>
                <div className="font-head font-bold text-xl uppercase tracking-tight">User Management</div>
                <form action={async () => { "use server"; await logout(); }}>
                    <Button variant="destructive" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">LOGOUT</Button>
                </form>
            </nav>

            <div className="container mx-auto p-4 md:p-8">
                <div className="border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                    <div className="bg-black text-white p-4 border-b-2 border-black flex justify-between items-center">
                        <h2 className="font-head font-bold text-xl">REGISTERED USERS ({users.length})</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-100 border-b-2 border-black text-sm">
                            <tr>
                                <th className="p-4 font-bold uppercase">User Details</th>
                                <th className="p-4 font-bold uppercase">Role</th>
                                <th className="p-4 font-bold uppercase">Household</th>
                                <th className="p-4 font-bold uppercase text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-black">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-yellow-50/50 transition-colors">
                                    <td className="p-4">
                                        <p className="font-bold text-lg">{user.fullName}</p>
                                        <p className="text-gray-500 text-sm font-medium">{user.email}</p>
                                        <p className="text-xs text-gray-400 mt-1">{user.location || "No Location"}</p>
                                    </td>
                                    <td className="p-4">
                                        {user.role === 'ADMIN' ? (
                                            <span className="bg-black text-white px-3 py-1 text-xs font-bold rounded-none inline-flex items-center gap-1 border-2 border-transparent">
                                            <Shield className="w-3 h-3"/> ADMIN
                                        </span>
                                        ) : (
                                            <span className="bg-white text-black px-3 py-1 text-xs font-bold rounded-none border-2 border-black">USER</span>
                                        )}
                                    </td>
                                    <td className="p-4 font-medium">
                                        {user.householdSize} Members<br/>
                                        <span className="text-xs text-gray-500">{user.budgetRange} Budget</span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {/* EDIT BUTTON */}
                                            <Link href={`/admin/users/${user.id}`}>
                                                <Button size="sm" className="bg-primary text-black border-2 border-black rounded-none font-bold shadow-sm hover:bg-primary-hover">
                                                    <Edit className="w-4 h-4"/>
                                                </Button>
                                            </Link>

                                            {/* DELETE BUTTON */}
                                            {user.role !== 'ADMIN' && (
                                                <form action={deleteUser}>
                                                    <input type="hidden" name="userId" value={user.id} />
                                                    <Button variant="destructive" size="sm" className="border-2 border-black rounded-none font-bold shadow-sm">
                                                        <Trash2 className="w-4 h-4"/>
                                                    </Button>
                                                </form>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}