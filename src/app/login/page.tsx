import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { loginUser } from "@/app/actions/auth-actions";

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <Card className="w-full max-w-md border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white p-0 overflow-hidden">
                {/* Custom Header using div because CardHeader is unavailable */}
                <div className="p-6 border-b-2 border-black bg-primary">
                    <h1 className="text-2xl font-head font-black uppercase text-center">Welcome Back</h1>
                </div>
                <div className="p-6">
                    <form action={loginUser} className="space-y-4">
                        <div className="space-y-2">
                            <label className="font-bold text-sm">Email</label>
                            <input
                                name="email"
                                type="email"
                                required
                                className="w-full h-10 px-3 border-2 border-black rounded-none focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                                placeholder="user@prayangshu.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="font-bold text-sm">Password</label>
                            <input
                                name="password"
                                type="password"
                                required
                                className="w-full h-10 px-3 border-2 border-black rounded-none focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                                placeholder="••••••••"
                            />
                        </div>
                        <Button className="w-full bg-black text-white hover:bg-gray-800 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all font-bold rounded-none h-12">
                            LOGIN
                        </Button>
                    </form>
                    <div className="mt-4 text-center text-sm font-medium">
                        New here? <Link href="/register" className="underline decoration-2 underline-offset-2 hover:text-primary">Create an account</Link>
                    </div>
                </div>
            </Card>
        </div>
    );
}