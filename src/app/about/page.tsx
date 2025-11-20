// src/app/about/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from "@/components/retroui/Button";
import { Card } from "@/components/retroui/Card";
import { GuestNavbar } from '@/components/layout/GuestNavbar';
import { Footer } from '@/components/layout/Footer';
import Link from 'next/link';
import Image from 'next/image';
import { Github } from 'lucide-react';

const teamMembers = [
    {
        image: '/soniya.jpg',
        name: 'Mst Soniya Akter',
        role: 'Team Lead & UX/UI',
        github: 'https://github.com/soniya0005/',
    },
    {
        image: '/prayangshuuu.jpg',
        name: 'Prayangshu Biswas Hritwick',
        role: 'Developer',
        github: 'https://github.com/prayangshuuu',
    },
    {
        image: '/bornita.jpg',
        name: 'Bornita Ghosh',
        role: 'Researcher',
        github: 'https://github.com/Bornita129',
    },
];

const TeamMemberCard = ({ image, name, role, github }: typeof teamMembers[0]) => (
    <Card className="border-2 border-border shadow-lg rounded-none bg-card overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl">
        <div className="bg-muted/20 border-b-2 border-border aspect-square overflow-hidden">
            <Image
                src={image}
                alt={`Photo of ${name}`}
                width={400}
                height={400}
                className="w-full h-full object-cover"
            />
        </div>
        <Card.Header>
            <Card.Title className="text-2xl font-head font-bold">{name}</Card.Title>
            <p className="text-muted-foreground font-bold">{role}</p>
        </Card.Header>
        <Card.Content>
            <a href={github} target="_blank" rel="noopener noreferrer">
                <Button className="w-full border-2 border-border rounded-none font-bold shadow-md">
                    <Github className="w-4 h-4 mr-2" />
                    View GitHub
                </Button>
            </a>
        </Card.Content>
    </Card>
);

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-background font-sans flex flex-col">
            <GuestNavbar />
            <main className="container mx-auto p-4 md:p-8 flex-1">
                <PageHeader
                    title="Meet the Team"
                    subtitle="We are Off By One, the minds behind Sustainabite."
                />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {teamMembers.map(member => (
                        <TeamMemberCard key={member.name} {...member} />
                    ))}
                </div>
            </main>
            <Footer />
        </div>
    );
}