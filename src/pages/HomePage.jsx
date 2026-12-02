import React from 'react';
import { ArrowUpRight, Gift, HandHeart, Users } from 'lucide-react';
import MissionVision from '../components/home/MissionVision';
import StatsCounter from '../components/home/StatsCounter';
import { Button, Card, Container, Reveal, SectionHeading } from '../components/ui';

const waysToHelp = [
    { title: 'Give what you can', description: 'Help provide food and other essentials for families in our community.', Icon: Gift, to: '/items', action: 'See items needed' },
    { title: 'Take part', description: 'Register as a participant in this year’s Christmas outreach.', Icon: Users, to: '/register', action: 'Register' },
    { title: 'Make a donation', description: 'Support the Christmas outreach with a bank transfer.', Icon: HandHeart, to: '/donate', action: 'Get bank details' },
];

const HomePage = () => (
    <>
        <div className="home-offscreen home-mission"><Reveal><MissionVision /></Reveal></div>
        <Container as="section" className="home-offscreen py-16">
            <Reveal><SectionHeading title="How you can help" /></Reveal>
            <div className="grid gap-4 md:grid-cols-3">
                {waysToHelp.map(({ title, description, Icon, to, action }) => (
                    <Reveal key={to} className="h-full">
                        <Card className="flex h-full flex-col items-start p-6">
                            <Icon className="mb-5 text-cranberry" aria-hidden="true" size={27} />
                            <h3 className="text-2xl font-semibold">{title}</h3>
                            <p className="mb-5 mt-2 flex-1 text-muted">{description}</p>
                            <Button to={to} variant="secondary">{action} <ArrowUpRight aria-hidden="true" size={15} /></Button>
                        </Card>
                    </Reveal>
                ))}
            </div>
        </Container>
        <div className="home-offscreen"><StatsCounter /></div>
        <Container as="section" className="home-offscreen py-16">
            <Reveal>
                <Card className="grid overflow-hidden sm:grid-cols-[minmax(0,16rem)_1fr] sm:items-center">
                    <img
                        src="/images/outreach-2025.webp"
                        alt="Love at Christmas outreach poster for December 2025"
                        width="448"
                        height="448"
                        loading="lazy"
                        decoding="async"
                        className="aspect-square max-h-72 w-full object-contain"
                    />
                    <div className="p-6 sm:p-10">
                        <SectionHeading title="From the outreach" description="See the 2025 event poster and browse the Love at Christmas gallery." />
                        <Button to="/gallery" variant="secondary">View the gallery <ArrowUpRight aria-hidden="true" size={15} /></Button>
                    </div>
                </Card>
            </Reveal>
        </Container>
        <section className="home-offscreen bg-evergreen text-white">
            <Container className="py-16">
                <Reveal>
                    <h2 className="mb-6 text-4xl font-semibold">Share the joy this Christmas</h2>
                    <div className="flex flex-wrap gap-3">
                        <Button to="/register" variant="secondary">Register now</Button>
                        <Button to="/donate">Make a donation</Button>
                    </div>
                </Reveal>
            </Container>
        </section>
    </>
);

export default HomePage;
