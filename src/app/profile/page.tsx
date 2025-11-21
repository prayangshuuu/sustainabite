// src/app/profile/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { getUserData } from '@/app/actions/dashboard-actions';
import { redirect } from 'next/navigation';
import { Shield, User } from 'lucide-react';
import Link from 'next/link';
import { updateUserProfile } from '@/app/actions/profile-actions';
import { UserNavbar } from '@/components/layout/UserNavbar';
import { AdminNavbar } from '@/components/layout/AdminNavbar';
import { Footer } from '@/components/layout/Footer';

export const dynamic = 'force-dynamic';

const FormWrapper = ({ children }: { children: React.ReactNode }) => (
    <Card className="border-2 border-border shadow-xl rounded-none bg-card p-8 max-w-3xl mx-auto">
        {children}
    </Card>
);

const FormActions = ({ children }: { children: React.ReactNode }) => (
    <div className="flex justify-end pt-6 border-t-2 border-border/20">
        {children}
    </div>
);

export default async function ProfilePage() {
    const data = await getUserData();
    if (!data?.user) {
        redirect('/login');
    }
    const { user } = data;
    const isAdmin = user.role === 'ADMIN';

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            {isAdmin ? <AdminNavbar adminName={user.fullName} /> : <UserNavbar userName={user.fullName} />}
            
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="My Profile"
                    subtitle="Manage your personal information and application settings."
                />

                <FormWrapper>
                    <div className="flex items-center justify-between pb-6 border-b-2 border-border/20 mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-primary border-2 border-border flex items-center justify-center shadow-md">
                                {isAdmin ? <Shield className="w-8 h-8 text-primary-foreground" /> : <User className="w-8 h-8 text-primary-foreground" />}
                            </div>
                            <div>
                                <h2 className="font-head text-2xl font-bold">{user.fullName}</h2>
                                <p className="text-muted-foreground">{user.email}</p>
                            </div>
                        </div>
                        {isAdmin && (
                            <Link href="/admin">
                                <Button variant="secondary" className="border-2 border-border rounded-none font-bold shadow-sm">
                                    Admin Dashboard
                                </Button>
                            </Link>
                        )}
                    </div>

                    <form action={updateUserProfile} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                label="Full Name"
                                name="fullName"
                                type="text"
                                defaultValue={user.fullName}
                                required
                            />
                            <FormInput
                                label="Email Address (Cannot be changed)"
                                name="email"
                                type="email"
                                defaultValue={user.email}
                                disabled
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                label="Household Size"
                                name="householdSize"
                                type="number"
                                defaultValue={user.householdSize}
                                required
                            />
                            <FormInput
                                label="Location (Optional)"
                                name="location"
                                type="text"
                                defaultValue={user.location || ''}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground block">Dietary Preferences (Optional)</label>
                            <select 
                                name="dietaryPref"
                                defaultValue={user.dietaryPref || ''}
                                className="w-full p-3 bg-background border-2 border-border rounded-none font-bold shadow-inner"
                            >
                                <option value="">No Preference</option>
                                <option value="vegetarian">Vegetarian</option>
                                <option value="vegan">Vegan</option>
                                <option value="gluten-free">Gluten-Free</option>
                            </select>
                        </div>
                        <FormActions>
                            <Button type="submit" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                                Update Profile
                            </Button>
                        </FormActions>
                    </form>
                </FormWrapper>
            </main>
            <Footer />
        </div>
    );
}