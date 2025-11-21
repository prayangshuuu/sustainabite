// src/app/admin/community/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/retroui/Button';
import { Card } from '@/components/retroui/Card';
import { Badge } from '@/components/retroui/Badge';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { deleteCommunityPost } from '@/app/actions/admin-actions';

export const dynamic = 'force-dynamic';

async function getCommunityPosts() {
    return await prisma.communityPost.findMany({
        orderBy: { createdAt: 'desc' },
        include: { 
            donor: { select: { fullName: true } },
            receiver: { select: { fullName: true } }
        },
    });
}

export default async function AdminCommunityPage() {
    const posts = await getCommunityPosts();

    return (
        <div>
            <PageHeader
                title="Community Share Management"
                subtitle={`A total of ${posts.length} posts found.`}
            />
            <Card className="border-2 border-border shadow-xl rounded-none bg-card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/10 border-b-2 border-border">
                            <tr>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Title</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Donor</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Receiver</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground">Status</th>
                                <th className="p-4 font-bold uppercase text-sm text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {posts.map((post) => (
                                <tr key={post.id} className="border-b-2 border-border/20 last:border-b-0 hover:bg-muted/10">
                                    <td className="p-4 font-medium text-foreground">{post.title}</td>
                                    <td className="p-4 text-muted-foreground">{post.donor.fullName}</td>
                                    <td className="p-4 text-muted-foreground">{post.receiver?.fullName || 'N/A'}</td>
                                    <td className="p-4">
                                        <Badge className={`rounded-none font-bold text-xs uppercase ${post.status === 'AVAILABLE' ? 'bg-primary/20 text-primary border-primary/30' : 'bg-muted/30 text-muted-foreground border-muted/30'}`}>
                                            {post.status}
                                        </Badge>
                                    </td>
                                    <td className="p-4 flex justify-end gap-2">
                                        <form action={deleteCommunityPost.bind(null, post.id)}>
                                            <Button variant="outline" size="sm" type="submit" className="border-2 border-destructive text-destructive rounded-none hover:bg-destructive hover:text-destructive-foreground">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </form>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}