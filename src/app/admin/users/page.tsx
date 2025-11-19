import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getAllUsers, deleteUser } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Trash2, Shield, Edit, ArrowLeft } from "lucide-react";

export default async function AdminUsersPage() {
    const users = await getAllUsers();

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <AdminNavbar />

            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader title="User Registry" subtitle={`Total registered accounts: ${users.length}`}>
                    <Link href="/admin">
                        <Button variant="outline" className="border-2 border-border font-bold rounded-none bg-card">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back
                        </Button>
                    </Link>
                </PageHeader>

                <div className="border-2 border-border bg-card shadow-md overflow-hidden rounded-none">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-foreground text-background border-b-2 border-border text-sm">
                            <tr>
                                <th className="p-4 font-bold uppercase tracking-wider">Identity</th>
                                <th className="p-4 font-bold uppercase tracking-wider">Role</th>
                                <th className="p-4 font-bold uppercase tracking-wider">Stats</th>
                                <th className="p-4 font-bold uppercase tracking-wider text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-border">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-accent/20 transition-colors">
                                    <td className="p-4">
                                        <p className="font-bold text-lg text-foreground">{user.fullName}</p>
                                        <p className="text-muted-foreground text-sm font-medium">{user.email}</p>
                                        <p className="text-xs text-muted-foreground/60 mt-1">{user.location || "Location not set"}</p>
                                    </td>
                                    <td className="p-4">
                                        {user.role === 'ADMIN' ? (
                                            <span className="bg-foreground text-background px-3 py-1 text-xs font-bold rounded-none inline-flex items-center gap-1">
                                            <Shield className="w-3 h-3"/> ADMIN
                                        </span>
                                        ) : (
                                            <span className="bg-background text-foreground px-3 py-1 text-xs font-bold rounded-none border-2 border-border">USER</span>
                                        )}
                                    </td>
                                    <td className="p-4 font-medium text-foreground">
                                        {user.householdSize} Members<br/>
                                        <span className="text-xs text-muted-foreground">{user.budgetRange} Budget</span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Link href={`/admin/users/${user.id}`}>
                                                <Button size="sm" className="bg-primary text-primary-foreground border-2 border-border rounded-none font-bold shadow-sm hover:bg-primary-hover">
                                                    <Edit className="w-4 h-4"/>
                                                </Button>
                                            </Link>

                                            {user.role !== 'ADMIN' && (
                                                <form action={deleteUser}>
                                                    <input type="hidden" name="userId" value={user.id} />
                                                    <Button variant="destructive" size="sm" className="border-2 border-border rounded-none font-bold shadow-sm">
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
            </main>
            <Footer />
        </div>
    );
}