import React, { useState, useEffect } from 'react';
import { Gift, HandHeart, House, Users } from 'lucide-react';
import { Button, Card, Container, Reveal, SectionHeading } from '../ui';
import AnimatedNumber from '../ui/AnimatedNumber';
import { firestoreService, collections } from '../../services/firestore';

const StatsCounter = () => {
    const [previewItems, setPreviewItems] = useState([]);
    const [stats, setStats] = useState({
        itemsCollected: 0,
        volunteers: 0,
        participants: 0,
        familiesHelped: 0
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            // Use Firebase Firestore to fetch data from all three collections
            const [itemsData, volunteersData, participantsData] = await Promise.all([
                firestoreService.getAll(collections.ITEMS_INVENTORY),
                firestoreService.getAll(collections.VOLUNTEERS),
                firestoreService.getAll(collections.PARTICIPANTS)
            ]);

            // Calculate total items received from Firestore data
            const totalItems = itemsData.reduce((sum, item) => sum + (item.quantity_received || 0), 0);

            setPreviewItems(itemsData.filter(item => item.quantity_received < item.quantity_needed).slice(0, 3));

            setStats({
                itemsCollected: totalItems,
                volunteers: volunteersData?.length || 0,
                participants: participantsData?.length || 0,
                familiesHelped: Math.floor((participantsData?.length || 0) / 4) // Estimate families helped
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const statsData = [
        {
            label: 'Items Collected',
            value: stats.itemsCollected,
            Icon: Gift
        },
        {
            label: 'Volunteers Registered',
            value: stats.volunteers,
            Icon: Users
        },
        {
            label: 'Participants Helped',
            value: stats.participants,
            Icon: HandHeart
        },
        {
            label: 'Families Supported',
            value: stats.familiesHelped,
            Icon: House
        }
    ];

    return (
        <>
        <section className="border-y border-line bg-surface">
            <Container className="py-16">
                <Reveal><SectionHeading title="Our impact so far" /></Reveal>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                    {statsData.map(({ Icon, label, value }) => (
                        <Reveal key={label}>
                            <Card className="h-full bg-canvas p-4 sm:p-6">
                                <Icon aria-hidden="true" className="mb-4 text-cranberry" size={24} />
                                <div className="break-words font-display text-3xl font-semibold"><AnimatedNumber value={value} />+</div>
                                <div className="mt-1 text-sm text-muted">{label}</div>
                            </Card>
                        </Reveal>
                    ))}
                </div>
            </Container>
        </section>
        {previewItems.length > 0 && (
            <Container as="section" className="pt-16">
                <Reveal><SectionHeading title="Items still needed" /></Reveal>
                <ul className="mb-6 grid gap-3 md:grid-cols-3">
                    {previewItems.map(item => (
                        <li key={item.id}>
                            <Reveal className="panel p-5">
                                <h3 className="break-words text-xl font-semibold">{item.item_name}</h3>
                                <p className="mt-1 text-sm text-muted">{(item.quantity_needed - item.quantity_received).toLocaleString()} still needed</p>
                            </Reveal>
                        </li>
                    ))}
                </ul>
                <Button to="/items" variant="secondary">Browse all items</Button>
            </Container>
        )}
        </>
    );
};

export default StatsCounter;
