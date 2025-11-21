interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    options: { label: string; value: string }[];
}

export function FormSelect({ label, options, className, ...props }: FormSelectProps) {
    return (
        <div className="space-y-2">
            <label className="font-bold text-sm uppercase tracking-wide text-foreground">
                {label}
            </label>
            <div className="relative">
                <select
                    {...props}
                    className="w-full h-12 px-4 border-2 border-border rounded-none bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all appearance-none cursor-pointer"
                >
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                {/* Custom Chevron */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="square"/>
                    </svg>
                </div>
            </div>
        </div>
    );
}
```eof

**File:** `src/components/ui/FormTextarea.tsx`
```tsx:FormTextarea:src/components/ui/FormTextarea.tsx
interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
}

export function FormTextarea({ label, className, ...props }: FormTextareaProps) {
    return (
        <div className="space-y-2">
            <label className="font-bold text-sm uppercase tracking-wide text-foreground">
                {label}
            </label>
            <textarea
                {...props}
                className="w-full p-4 border-2 border-border rounded-none bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all min-h-[120px]"
            />
        </div>
    );
}
```eof

---

### Phase 2: The Admin Dashboard

**File:** `src/app/admin/page.tsx`
*Refactored to use `AdminNavbar` and `PageHeader`.*

```tsx:AdminDashboard:src/app/admin/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { getAdminStats } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Users, BookOpen, Database, Activity, ArrowRight, Camera } from "lucide-react";

export default async function AdminDashboard() {
    const stats = await getAdminStats();

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8 space-y-12">

                {/* --- OVERVIEW --- */}
                <section>
                    <PageHeader title="System Overview" subtitle="Live metrics across the platform." />

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <StatCard icon={<Users/>} label="Total Users" value={stats.userCount} color="bg-accent" />
                        <StatCard icon={<BookOpen/>} label="Resources" value={stats.resourceCount} color="bg-blue-200" />
                        <StatCard icon={<Database/>} label="Food DB" value={stats.foodRefCount} color="bg-green-200" />
                        <StatCard icon={<Activity/>} label="Total Logs" value={stats.logsCount} color="bg-card" />
                    </div>
                </section>

                {/* --- MODULES --- */}
                <section>
                    <div className="border-b-2 border-border pb-4 mb-8">
                        <h2 className="font-head font-black text-3xl uppercase tracking-tight">Control Modules</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <ModuleCard
                            title="User Management"
                            description="Access global user registry. Reset credentials, modify role permissions, and manage account deletion."
                            icon={<Users className="w-6 h-6"/>}
                            link="/admin/users"
                            buttonText="Access Registry"
                        />

                        <ModuleCard
                            title="Knowledge Base"
                            description="CMS for sustainability tips. Create, edit, and delete content visible on the public Resources page."
                            icon={<BookOpen className="w-6 h-6"/>}
                            link="/admin/resources"
                            buttonText="Manage Content"
                        />

                        <ModuleCard
                            title="Food Database"
                            description="Configure standard food items, average costs, and expiration logic used for user dropdowns."
                            icon={<Database className="w-6 h-6"/>}
                            link="/admin/foods"
                            buttonText="Configure DB"
                        />

                        <div className="relative">
                            <div className="absolute -top-3 -right-2 bg-destructive text-destructive-foreground px-3 py-1 text-xs font-bold border-2 border-border transform rotate-3 z-10 shadow-sm">
                                ACTION REQUIRED
                            </div>
                            <ModuleCard
                                title="Scan Processor"
                                description="Manual intervention queue for optical character recognition (OCR). Process user receipts."
                                icon={<Camera className="w-6 h-6"/>}
                                link="/admin/scans"
                                buttonText="Open Queue"
                                inverted={true}
                            />
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

// Helper Sub-components for cleaner code
function StatCard({ icon, label, value, color }: any) {
    return (
        <div className={`border-2 border-border p-6 shadow-[4px_4px_0px_0px_var(--border)] hover:-translate-y-1 transition-transform ${color}`}>
            <div className="flex items-center gap-2 mb-2 text-foreground/80">
                <span className="w-5 h-5">{icon}</span>
                <span className="font-bold text-xs uppercase tracking-widest">{label}</span>
            </div>
            <p className="text-5xl font-head font-black text-foreground">{value}</p>
        </div>
    );
}

function ModuleCard({ title, description, icon, link, buttonText, inverted }: any) {
    return (
        <Card className={`p-8 border-2 border-border shadow-xl flex flex-col hover:shadow-2xl transition-shadow rounded-none ${inverted ? 'bg-foreground text-background' : 'bg-card text-foreground'}`}>
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 border-2 border-current ${inverted ? 'bg-background text-foreground' : 'bg-foreground text-background'}`}>
                    {icon}
                </div>
            </div>
            <h3 className="text-2xl font-head font-black uppercase mb-2">{title}</h3>
            <p className={`mb-8 font-medium flex-1 leading-relaxed ${inverted ? 'text-background/80' : 'text-muted-foreground'}`}>
                {description}
            </p>
            <Link href={link}>
                <Button className={`w-full h-12 border-2 border-current font-bold rounded-none shadow-sm transition-colors ${inverted ? 'bg-transparent hover:bg-background hover:text-foreground' : 'bg-primary text-primary-foreground hover:bg-primary-hover'}`}>
                    {buttonText} <ArrowRight className="ml-2 w-4 h-4"/>
                </Button>
            </Link>
        </Card>
    );
}
```eof

---

### Phase 3: User Management Pages

**File:** `src/app/admin/users/page.tsx`

```tsx:AdminUsers:src/app/admin/users/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getAllUsers, deleteUser } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { ArrowLeft, Trash2, Shield, Edit } from "lucide-react";

export default async function AdminUsersPage() {
    const users = await getAllUsers();

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8">
                <PageHeader title="User Registry" subtitle={`Total Registered: ${users.length}`}>
                    <Link href="/admin">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-background shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back to Dashboard
                        </Button>
                    </Link>
                </PageHeader>

                <div className="border-2 border-border bg-card shadow-[8px_8px_0px_0px_var(--border)] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-foreground text-background border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm tracking-wider">Identity</th>
                                <th className="p-4 font-bold uppercase text-sm tracking-wider">Role</th>
                                <th className="p-4 font-bold uppercase text-sm tracking-wider">Stats</th>
                                <th className="p-4 font-bold uppercase text-sm tracking-wider text-right">Control</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-border">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-accent/20 transition-colors">
                                    <td className="p-4">
                                        <p className="font-bold text-lg leading-none">{user.fullName}</p>
                                        <p className="text-muted-foreground text-sm font-mono mt-1">{user.email}</p>
                                        {user.location && <span className="text-xs font-bold bg-muted/20 px-1 mt-1 inline-block border border-border">{user.location}</span>}
                                    </td>
                                    <td className="p-4">
                                        {user.role === 'ADMIN' ? (
                                            <span className="bg-black text-white px-3 py-1 text-xs font-bold rounded-none inline-flex items-center gap-1 border-2 border-transparent shadow-sm">
                                            <Shield className="w-3 h-3"/> ADMIN
                                        </span>
                                        ) : (
                                            <span className="bg-white text-black px-3 py-1 text-xs font-bold rounded-none border-2 border-border">USER</span>
                                        )}
                                    </td>
                                    <td className="p-4 font-medium text-sm">
                                        <div className="flex flex-col gap-1">
                                            <span>Size: {user.householdSize}</span>
                                            <span className="text-muted-foreground">Budget: {user.budgetRange}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Link href={`/admin/users/${user.id}`}>
                                                <Button size="icon" className="bg-primary text-primary-foreground border-2 border-border rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                                                    <Edit className="w-4 h-4"/>
                                                </Button>
                                            </Link>

                                            {user.role !== 'ADMIN' && (
                                                <form action={deleteUser}>
                                                    <input type="hidden" name="userId" value={user.id} />
                                                    <Button size="icon" variant="outline" className="border-2 border-destructive text-destructive rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none hover:bg-destructive hover:text-destructive-foreground">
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
    ```eof

**File:** `src/app/admin/users/[id]/page.tsx`

```tsx:EditUser:src/app/admin/users/[id]/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { getUserById, updateUserAdmin } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { ArrowLeft, Save, UserCog } from "lucide-react";

export default async function EditUserPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const user = await getUserById(id);

    if (!user) return <div>User not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8 flex justify-center">
                <Card className="w-full max-w-2xl border-2 border-border shadow-xl rounded-none bg-card p-0 overflow-hidden">

                    {/* Header */}
                    <div className="bg-foreground text-background p-6 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-primary border-2 border-background flex items-center justify-center text-foreground">
                                <UserCog className="w-6 h-6"/>
                            </div>
                            <div>
                                <h1 className="text-2xl font-head font-black uppercase tracking-tight">Edit Profile</h1>
                                <p className="text-sm opacity-80 font-mono">ID: {user.id.slice(0,8)}...</p>
                            </div>
                        </div>
                        <Link href="/admin/users">
                            <Button variant="outline" size="sm" className="border-2 border-background text-background hover:bg-background hover:text-foreground font-bold rounded-none">
                                <ArrowLeft className="w-4 h-4"/>
                            </Button>
                        </Link>
                    </div>

                    <div className="p-8">
                        <form action={updateUserAdmin} className="space-y-6">
                            <input type="hidden" name="id" value={user.id} />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput label="Full Name" name="fullName" defaultValue={user.fullName} required />
                                <FormInput label="Email" name="email" defaultValue={user.email} required />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormSelect
                                    label="Role Assignment"
                                    name="role"
                                    defaultValue={user.role}
                                    options={[
                                        { label: "User", value: "USER" },
                                        { label: "Administrator", value: "ADMIN" }
                                    ]}
                                />
                                <FormInput label="Household Size" name="householdSize" type="number" defaultValue={user.householdSize} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormSelect
                                    label="Budget Range"
                                    name="budgetRange"
                                    defaultValue={user.budgetRange || "Medium"}
                                    options={[
                                        { label: "Low ($)", value: "Low" },
                                        { label: "Medium ($$)", value: "Medium" },
                                        { label: "High ($$$)", value: "High" }
                                    ]}
                                />
                                <FormSelect
                                    label="Dietary Pref"
                                    name="dietaryPref"
                                    defaultValue={user.dietaryPref || "None"}
                                    options={[
                                        { label: "None", value: "None" },
                                        { label: "Vegetarian", value: "Vegetarian" },
                                        { label: "Vegan", value: "Vegan" },
                                        { label: "Halal", value: "Halal" }
                                    ]}
                                />
                            </div>

                            <FormInput label="Location" name="location" defaultValue={user.location || ""} />

                            <div className="pt-6 border-t-2 border-border mt-6">
                                <Button className="w-full h-14 bg-black text-white border-2 border-black rounded-none font-bold uppercase hover:bg-primary hover:text-black transition-all shadow-[4px_4px_0px_0px_var(--border)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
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
    ```eof

---

### Phase 4: Food Database Pages

**File:** `src/app/admin/foods/page.tsx`

```tsx:AdminFoods:src/app/admin/foods/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { getAllFoods, addFoodReference, deleteFoodReference } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { ArrowLeft, Trash2, Plus, Edit } from "lucide-react";

export default async function AdminFoodPage() {
    const foods = await getAllFoods();

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8">
                <PageHeader title="Food Database" subtitle="Manage standard items for autocomplete.">
                    <Link href="/admin">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-background shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back
                        </Button>
                    </Link>
                </PageHeader>

                <div className="grid lg:grid-cols-3 gap-8">

                    {/* ADD FORM */}
                    <div className="lg:col-span-1">
                        <Card className="border-2 border-border bg-card p-6 shadow-[8px_8px_0px_0px_var(--border)] sticky top-24 rounded-none">
                            <div className="flex items-center gap-2 mb-6 border-b-2 border-border pb-4">
                                <div className="bg-primary p-2 border-2 border-border">
                                    <Plus className="w-5 h-5 text-primary-foreground"/>
                                </div>
                                <h2 className="text-xl font-head font-bold uppercase">Add Item</h2>
                            </div>

                            <form action={addFoodReference} className="space-y-4">
                                <FormInput label="Item Name" name="name" placeholder="e.g. Cheddar" required />

                                <FormSelect
                                    label="Category"
                                    name="category"
                                    options={[
                                        { label: "Dairy", value: "Dairy" },
                                        { label: "Vegetable", value: "Vegetable" },
                                        { label: "Fruit", value: "Fruit" },
                                        { label: "Grain", value: "Grain" },
                                        { label: "Protein", value: "Protein" },
                                        { label: "Pantry", value: "Pantry" }
                                    ]}
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="Expiry (Days)" name="typicalExpiry" type="number" required />
                                    <FormInput label="Avg Cost ($)" name="costPerUnit" type="number" step="0.01" required />
                                </div>

                                <Button className="w-full h-12 bg-foreground text-background border-2 border-border rounded-none font-bold hover:bg-primary hover:text-foreground mt-4">
                                    ADD TO DB
                                </Button>
                            </form>
                        </Card>
                    </div>

                    {/* LIST */}
                    <div className="lg:col-span-2 grid gap-4">
                        {foods.map((food) => (
                            <div key={food.id} className="flex items-center justify-between bg-card border-2 border-border p-4 shadow-sm hover:shadow-md transition-all group">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-muted/20 border-2 border-border flex items-center justify-center font-head font-bold text-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        {food.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-lg leading-none uppercase">{food.name}</p>
                                        <div className="flex gap-2 mt-2">
                                            <span className="text-xs font-bold bg-muted/30 px-2 py-0.5 border border-border">{food.category}</span>
                                            <span className="text-xs font-bold text-muted-foreground border border-transparent py-0.5">{food.typicalExpiry} Days</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Link href={`/admin/foods/${food.id}`}>
                                        <Button size="icon" className="bg-background text-foreground border-2 border-border rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                                            <Edit className="w-4 h-4"/>
                                        </Button>
                                    </Link>
                                    <form action={deleteFoodReference}>
                                        <input type="hidden" name="id" value={food.id} />
                                        <Button size="icon" variant="destructive" className="border-2 border-border rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
}
    ```eof

**File:** `src/app/admin/foods/[id]/page.tsx`

```tsx:EditFood:src/app/admin/foods/[id]/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { getFoodById, updateFoodReference } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { ArrowLeft, Save, Database } from "lucide-react";

export default async function EditFoodPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const food = await getFoodById(id);

    if (!food) return <div>Food not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8 flex justify-center">
                <Card className="w-full max-w-xl border-2 border-border shadow-xl rounded-none bg-card p-0 overflow-hidden">

                    {/* Header */}
                    <div className="bg-foreground text-background p-6 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-accent border-2 border-background flex items-center justify-center text-foreground">
                                <Database className="w-6 h-6"/>
                            </div>
                            <div>
                                <h1 className="text-2xl font-head font-black uppercase tracking-tight">Edit Item</h1>
                                <p className="text-sm opacity-80 font-mono">{food.name}</p>
                            </div>
                        </div>
                        <Link href="/admin/foods">
                            <Button variant="outline" size="sm" className="border-2 border-background text-background hover:bg-background hover:text-foreground font-bold rounded-none">
                                <ArrowLeft className="w-4 h-4"/>
                            </Button>
                        </Link>
                    </div>

                    <div className="p-8">
                        <form action={updateFoodReference} className="space-y-6">
                            <input type="hidden" name="id" value={food.id} />

                            <FormInput label="Item Name" name="name" defaultValue={food.name} required />

                            <FormSelect
                                label="Category"
                                name="category"
                                defaultValue={food.category}
                                options={[
                                    { label: "Dairy", value: "Dairy" },
                                    { label: "Vegetable", value: "Vegetable" },
                                    { label: "Fruit", value: "Fruit" },
                                    { label: "Grain", value: "Grain" },
                                    { label: "Protein", value: "Protein" },
                                    { label: "Pantry", value: "Pantry" }
                                ]}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <FormInput label="Expiry (Days)" name="typicalExpiry" type="number" defaultValue={food.typicalExpiry} required />
                                <FormInput label="Avg Cost ($)" name="costPerUnit" type="number" step="0.01" defaultValue={food.costPerUnit} required />
                            </div>

                            <Button className="w-full h-14 bg-black text-white border-2 border-black rounded-none font-bold uppercase hover:bg-primary hover:text-black transition-all shadow-[4px_4px_0px_0px_var(--border)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] mt-4">
                                <Save className="mr-2 w-5 h-5"/> Update Database
                            </Button>
                        </form>
                    </div>
                </Card>
            </div>
        </div>
    );
}
    ```eof

---

### Phase 5: Resource (Content) Pages

**File:** `src/app/admin/resources/page.tsx`

```tsx:AdminResources:src/app/admin/resources/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { addResource, deleteResource } from "@/app/actions/admin-actions";
import { prisma } from "@/lib/prisma";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { FormTextarea } from "@/components/ui/FormTextarea";
import { ArrowLeft, Trash2, Plus, Edit, BookOpen } from "lucide-react";

export default async function AdminResourcesPage() {
    const resources = await prisma.resource.findMany({ orderBy: { category: 'asc' } });

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8">
                <PageHeader title="Knowledge Base" subtitle="Manage sustainability tips and articles.">
                    <Link href="/admin">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-background shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back
                        </Button>
                    </Link>
                </PageHeader>

                <div className="grid lg:grid-cols-3 gap-8">

                    {/* ADD FORM */}
                    <div className="lg:col-span-1">
                        <Card className="border-2 border-border bg-card p-6 shadow-[8px_8px_0px_0px_var(--border)] sticky top-24 rounded-none">
                            <div className="flex items-center gap-2 mb-6 border-b-2 border-border pb-4">
                                <div className="bg-primary p-2 border-2 border-border">
                                    <Plus className="w-5 h-5 text-primary-foreground"/>
                                </div>
                                <h2 className="text-xl font-head font-bold uppercase">Add Content</h2>
                            </div>

                            <form action={addResource} className="space-y-4">
                                <FormInput label="Title" name="title" required />

                                <div className="grid grid-cols-2 gap-3">
                                    <FormSelect
                                        label="Category"
                                        name="category"
                                        options={[
                                            { label: "Vegetable", value: "Vegetable" },
                                            { label: "Fruit", value: "Fruit" },
                                            { label: "Dairy", value: "Dairy" },
                                            { label: "Grain", value: "Grain" },
                                            { label: "Protein", value: "Protein" },
                                            { label: "Waste", value: "Waste Reduction" },
                                            { label: "Budget", value: "Budget" }
                                        ]}
                                    />
                                    <FormSelect
                                        label="Type"
                                        name="type"
                                        options={[
                                            { label: "Tip", value: "Tip" },
                                            { label: "Article", value: "Article" },
                                            { label: "Video", value: "Video" },
                                            { label: "Recipe", value: "Recipe" }
                                        ]}
                                    />
                                </div>

                                <FormTextarea label="Description" name="description" required />
                                <FormInput label="URL (Optional)" name="url" />

                                <Button className="w-full h-12 bg-foreground text-background border-2 border-border rounded-none font-bold hover:bg-primary hover:text-foreground mt-4">
                                    PUBLISH
                                </Button>
                            </form>
                        </Card>
                    </div>

                    {/* LIST */}
                    <div className="lg:col-span-2 grid gap-4">
                        {resources.map((res) => (
                            <div key={res.id} className="bg-card border-2 border-border p-5 shadow-sm hover:shadow-md transition-all group flex flex-col md:flex-row justify-between items-start gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="bg-primary text-primary-foreground px-2 py-0.5 text-xs font-bold border-2 border-border">{res.category}</span>
                                        <span className="text-xs text-muted-foreground font-bold uppercase border-2 border-border px-2 py-0.5 bg-muted/10">{res.type}</span>
                                    </div>
                                    <h3 className="font-bold text-lg leading-tight mb-1">{res.title}</h3>
                                    <p className="text-sm text-muted-foreground">{res.description}</p>
                                </div>
                                <div className="flex gap-2 self-end md:self-start">
                                    <Link href={`/admin/resources/${res.id}`}>
                                        <Button size="icon" className="bg-background text-foreground border-2 border-border rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                                            <Edit className="w-4 h-4"/>
                                        </Button>
                                    </Link>
                                    <form action={deleteResource}>
                                        <input type="hidden" name="id" value={res.id} />
                                        <Button size="icon" variant="destructive" className="border-2 border-border rounded-none shadow-[2px_2px_0px_0px_var(--border)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
}
    ```eof

**File:** `src/app/admin/resources/[id]/page.tsx`

```tsx:EditResource:src/app/admin/resources/[id]/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { getResourceById, updateResource } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { FormTextarea } from "@/components/ui/FormTextarea";
import { ArrowLeft, Save, BookOpen } from "lucide-react";

export default async function EditResourcePage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const resource = await getResourceById(id);

    if (!resource) return <div>Resource not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8 flex justify-center">
                <Card className="w-full max-w-xl border-2 border-border shadow-xl rounded-none bg-card p-0 overflow-hidden">

                    {/* Header */}
                    <div className="bg-foreground text-background p-6 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-primary border-2 border-background flex items-center justify-center text-foreground">
                                <BookOpen className="w-6 h-6"/>
                            </div>
                            <div>
                                <h1 className="text-2xl font-head font-black uppercase tracking-tight">Edit Content</h1>
                                <p className="text-sm opacity-80 font-mono truncate w-48">{resource.title}</p>
                            </div>
                        </div>
                        <Link href="/admin/resources">
                            <Button variant="outline" size="sm" className="border-2 border-background text-background hover:bg-background hover:text-foreground font-bold rounded-none">
                                <ArrowLeft className="w-4 h-4"/>
                            </Button>
                        </Link>
                    </div>

                    <div className="p-8">
                        <form action={updateResource} className="space-y-6">
                            <input type="hidden" name="id" value={resource.id} />

                            <FormInput label="Title" name="title" defaultValue={resource.title} required />

                            <div className="grid grid-cols-2 gap-4">
                                <FormSelect
                                    label="Category"
                                    name="category"
                                    defaultValue={resource.category}
                                    options={[
                                        { label: "Vegetable", value: "Vegetable" },
                                        { label: "Fruit", value: "Fruit" },
                                        { label: "Dairy", value: "Dairy" },
                                        { label: "Grain", value: "Grain" },
                                        { label: "Protein", value: "Protein" },
                                        { label: "Waste", value: "Waste Reduction" },
                                        { label: "Budget", value: "Budget" }
                                    ]}
                                />
                                <FormSelect
                                    label="Type"
                                    name="type"
                                    defaultValue={resource.type}
                                    options={[
                                        { label: "Tip", value: "Tip" },
                                        { label: "Article", value: "Article" },
                                        { label: "Video", value: "Video" },
                                        { label: "Recipe", value: "Recipe" }
                                    ]}
                                />
                            </div>

                            <FormTextarea label="Description" name="description" defaultValue={resource.description} required />
                            <FormInput label="URL (Optional)" name="url" defaultValue={resource.url || ""} />

                            <Button className="w-full h-14 bg-black text-white border-2 border-black rounded-none font-bold uppercase hover:bg-primary hover:text-black transition-all shadow-[4px_4px_0px_0px_var(--border)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] mt-4">
                                <Save className="mr-2 w-5 h-5"/> Update Content
                            </Button>
                        </form>
                    </div>
                </Card>
            </div>
        </div>
    );
}
    ```eof

---

### Phase 6: Scan Processor Pages

**File:** `src/app/admin/scans/page.tsx`

```tsx:AdminScans:src/app/admin/scans/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { getPendingScans, deleteScan } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { ArrowLeft, Eye, Camera, Trash2 } from "lucide-react";

export default async function AdminScansPage() {
    const scans = await getPendingScans();

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8">
                <PageHeader title="Scan Queue" subtitle={`Pending Processing: ${scans.length}`}>
                    <Link href="/admin">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-background shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back
                        </Button>
                    </Link>
                </PageHeader>

                {scans.length === 0 ? (
                    <div className="text-center p-16 border-2 border-dashed border-border bg-muted/10">
                        <div className="w-16 h-16 bg-muted border-2 border-border rounded-full flex items-center justify-center mx-auto mb-4">
                            <Camera className="w-8 h-8 text-muted-foreground"/>
                        </div>
                        <h2 className="text-2xl font-head font-bold mb-2">Queue Empty</h2>
                        <p className="text-muted-foreground">All uploads have been processed.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {scans.map((scan) => (
                            <div key={scan.id} className="border-2 border-border bg-card p-4 shadow-[8px_8px_0px_0px_var(--border)] flex flex-col">
                                <div className="aspect-video bg-muted border-2 border-border mb-4 flex items-center justify-center overflow-hidden relative group">
                                    <Camera className="w-12 h-12 text-muted-foreground/50"/>
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span className="text-white font-bold text-xs uppercase border-2 border-white px-2 py-1">Preview</span>
                                    </div>
                                </div>

                                <div className="mb-4 flex-1">
                                    <p className="font-bold text-lg mb-1">{scan.user.fullName}</p>
                                    <p className="text-xs text-muted-foreground font-mono">ID: {scan.id.slice(0,6)}...</p>
                                    <p className="text-xs text-muted-foreground mt-1">{new Date(scan.uploadedAt).toLocaleString()}</p>
                                </div>

                                <div className="grid grid-cols-4 gap-2">
                                    <Link href={`/admin/scans/${scan.id}`} className="col-span-3">
                                        <Button className="w-full bg-primary text-primary-foreground border-2 border-border rounded-none font-bold hover:bg-primary-hover shadow-sm">
                                            <Eye className="w-4 h-4 mr-2"/> PROCESS
                                        </Button>
                                    </Link>

                                    <form action={deleteScan} className="col-span-1">
                                        <input type="hidden" name="id" value={scan.id} />
                                        <Button size="icon" variant="outline" className="w-full border-2 border-destructive text-destructive rounded-none font-bold shadow-sm hover:bg-destructive hover:text-destructive-foreground" title="Discard">
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
    ```eof

**File:** `src/app/admin/scans/[id]/page.tsx`

```tsx:ProcessScan:src/app/admin/scans/[id]/page.tsx
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { getScanById, processScan } from "@/app/actions/admin-actions";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { ArrowLeft, CheckCircle, Camera } from "lucide-react";

export default async function ProcessScanPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const scan = await getScanById(id);

    if (!scan) return <div>Scan not found</div>;

    return (
        <div className="min-h-screen bg-background font-sans">
            <AdminNavbar />

            <div className="container mx-auto p-4 md:p-8">

                <div className="mb-6">
                    <Link href="/admin/scans">
                        <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-background shadow-sm">
                            <ArrowLeft className="mr-2 w-4 h-4"/> Back to Queue
                        </Button>
                    </Link>
                </div>

                <div className="grid lg:grid-cols-2 gap-8 items-start">

                    {