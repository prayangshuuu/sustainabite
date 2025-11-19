import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { Badge } from "@/components/retroui/Badge";
import { logout } from "@/lib/auth";
import { getUserData, addToInventory, logConsumption } from "@/app/actions/dashboard-actions";
import { Plus, Upload, Utensils } from "lucide-react";

export default async function Dashboard() {
    const data = await getUserData();

    if (!data || !data.user) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-background font-sans">
            {/* --- NAVBAR --- */}
            <nav className="border-b-2 border-black bg-white p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary border-2 border-black"></div>
                    <span className="font-head font-bold text-xl tracking-tight">DASHBOARD</span>
                </div>
                <div className="flex items-center gap-4">
                    {/* UPDATED: Link to Profile Page */}
                    <Link href="/profile" className="font-bold hidden sm:inline-block hover:underline decoration-2 underline-offset-4">
                        Hello, {data.user.fullName} 👤
                    </Link>
                    <form action={async () => { "use server"; await logout(); }}>
                        <Button variant="destructive" size="sm" className="border-2 border-black font-bold rounded-none shadow-sm">
                            LOGOUT
                        </Button>
                    </form>
                </div>
            </nav>

            <div className="container mx-auto p-4 md:p-8 space-y-8">

                {/* --- TOP STATS --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="border-2 border-black bg-accent p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none">
                        <h3 className="font-bold text-sm uppercase">Inventory Items</h3>
                        <p className="text-4xl font-head font-black">{data.inventory.length}</p>
                    </Card>
                    <Card className="border-2 border-black bg-blue-200 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none">
                        <h3 className="font-bold text-sm uppercase">Meals Logged</h3>
                        <p className="text-4xl font-head font-black">{data.logs.length}</p>
                    </Card>
                    <Card className="border-2 border-black bg-green-200 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none">
                        <h3 className="font-bold text-sm uppercase">Budget Range</h3>
                        <p className="text-2xl font-head font-black mt-2">{data.user.budgetRange || "Not Set"}</p>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* --- LEFT COLUMN: INVENTORY --- */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex justify-between items-end border-b-2 border-black pb-2">
                            <h2 className="text-3xl font-head font-black uppercase">Your Fridge</h2>
                            <Badge className="bg-primary text-black border-2 border-black rounded-none px-3 py-1">
                                {data.inventory.length} Items
                            </Badge>
                        </div>

                        {/* Add Item Form */}
                        <Card className="border-2 border-black p-4 bg-white rounded-none shadow-sm">
                            <h4 className="font-bold mb-2 flex items-center gap-2"><Plus className="w-4 h-4"/> Add New Item</h4>
                            <form action={addToInventory} className="flex flex-wrap gap-2">
                                <input name="name" placeholder="Item Name (e.g. Milk)" required className="flex-1 border-2 border-black px-2 py-1 rounded-none h-10 focus:outline-none focus:ring-2 focus:ring-primary" />
                                <input name="quantity" type="number" placeholder="Qty" required className="w-16 border-2 border-black px-2 py-1 rounded-none h-10" />
                                <select name="unit" className="border-2 border-black px-2 py-1 rounded-none h-10 bg-white">
                                    <option value="pcs">pcs</option>
                                    <option value="kg">kg</option>
                                    <option value="L">L</option>
                                </select>
                                <select name="category" className="border-2 border-black px-2 py-1 rounded-none h-10 bg-white">
                                    <option value="Dairy">Dairy</option>
                                    <option value="Vegetable">Veg</option>
                                    <option value="Fruit">Fruit</option>
                                    <option value="Grain">Grain</option>
                                    <option value="Protein">Protein</option>
                                </select>
                                <input name="expiry" type="number" placeholder="Days to Expire" required className="w-24 border-2 border-black px-2 py-1 rounded-none h-10" />
                                <Button className="bg-black text-white border-2 border-black rounded-none h-10 px-4 font-bold hover:bg-gray-800">ADD</Button>
                            </form>
                        </Card>

                        {/* Inventory List */}
                        <div className="grid gap-4">
                            {data.inventory.map((item) => (
                                <div key={item.id} className="flex items-center justify-between border-2 border-black p-3 bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-gray-100 border-2 border-black flex items-center justify-center font-bold">
                                            {item.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg leading-none">{item.name}</h4>
                                            <p className="text-xs text-gray-500 font-bold uppercase mt-1">
                                                Exp: {new Date(item.expiryDate).toLocaleDateString()} • {item.category}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="font-head font-bold text-xl">{item.quantity} <span className="text-sm font-sans font-normal">{item.unit}</span></span>

                                        {/* Eat Button (Log Consumption) */}
                                        <form action={logConsumption}>
                                            <input type="hidden" name="itemId" value={item.id} />
                                            <input type="hidden" name="itemName" value={item.name} />
                                            <input type="hidden" name="category" value={item.category} />
                                            <input type="hidden" name="quantity" value="1" />
                                            <Button size="icon" variant="outline" className="border-2 border-black rounded-none h-8 w-8 hover:bg-primary" title="Eat 1 unit">
                                                <Utensils className="w-4 h-4" />
                                            </Button>
                                        </form>
                                    </div>
                                </div>
                            ))}
                            {data.inventory.length === 0 && (
                                <div className="text-center p-8 border-2 border-dashed border-gray-400 text-gray-500 font-bold">
                                    Your fridge is empty! Add some items above.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* --- RIGHT COLUMN: ACTIONS & LOGS --- */}
                    <div className="space-y-8">

                        {/* Image Upload Placeholder */}
                        <Card className="border-2 border-black p-6 bg-primary/20 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                            <h3 className="font-head font-black uppercase mb-2">Quick Scan</h3>
                            <p className="text-sm mb-4">Upload a receipt or photo to auto-add items (Coming in Part 2).</p>
                            {/* UPDATED: Link to Upload Page */}
                            <Link href="/upload">
                                <Button className="w-full border-2 border-black bg-white text-black font-bold rounded-none hover:bg-gray-50">
                                    <Upload className="mr-2 w-4 h-4"/> Upload Image
                                </Button>
                            </Link>
                        </Card>

                        {/* Recent Logs */}
                        <div>
                            <h3 className="font-head font-black uppercase text-xl mb-4 border-b-2 border-black pb-2">Recent Activity</h3>
                            <div className="space-y-2">
                                {data.logs.map((log) => (
                                    <div key={log.id} className="text-sm border-l-4 border-black pl-3 py-1">
                                        <p><span className="font-bold">Consumed:</span> {log.quantity}x {log.itemName}</p>
                                        <p className="text-xs text-gray-500">{new Date(log.loggedAt).toLocaleDateString()}</p>
                                    </div>
                                ))}
                                {data.logs.length === 0 && <p className="text-sm text-gray-500">No activity yet.</p>}
                            </div>
                        </div>

                        {/* Smart Tips */}
                        <div>
                            <div className="flex justify-between items-end border-b-2 border-black pb-2 mb-4">
                                <h3 className="font-head font-black uppercase text-xl">Smart Tips</h3>
                                <Link href="/resources" className="text-xs font-bold underline decoration-2 hover:text-primary">VIEW ALL</Link>
                            </div>
                            <div className="space-y-3">
                                {data.resources.map((res) => (
                                    <Card key={res.id} className="p-3 border-2 border-black rounded-none bg-yellow-50 text-sm">
                                        <p className="font-bold mb-1">{res.title}</p>
                                        <p className="text-xs text-gray-600">{res.description}</p>
                                    </Card>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}