// src/pages/admin/AdminDashboard.jsx - CLEANED
import React, { lazy, Suspense, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { FileSpreadsheet, Images, ListChecks, Package, Users } from 'lucide-react';
import { Button, Container, Skeleton } from '../../components/ui';
import { fade, rise } from '../../lib/motion';

const ItemsManager = lazy(() => import('./ItemsManager'));
const RegistrationsManager = lazy(() => import('./RegistrationsManager'));
const FAQManager = lazy(() => import('./FAQManager'));
const GalleryManager = lazy(() => import('./GalleryManager'));
const CSVUploadPage = lazy(() => import('./CSVUploadPage'));

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('items');
    const reduced = useReducedMotion();
    const { admin, logout } = useAuth();

    const tabs = [
        { id: 'items', name: 'Items Management', Icon: Package },
        { id: 'registrations', name: 'Registrations', Icon: Users },
        { id: 'faqs', name: 'FAQs', Icon: ListChecks },
        { id: 'gallery', name: 'Gallery', Icon: Images },
        { id: 'csv-upload', name: 'CSV Upload', Icon: FileSpreadsheet }
    ];

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    const renderActiveTab = () => {
        switch (activeTab) {
            case 'items':
                return <ItemsManager />;
            case 'registrations':
                return <RegistrationsManager />;
            case 'faqs':
                return <FAQManager />;
            case 'gallery':
                return <GalleryManager />;
            case 'csv-upload':
                return <CSVUploadPage />;
            default:
                return <ItemsManager />;
        }
    };

    return (
        <div className="admin-workspace min-h-screen">
            <header className="bg-evergreen text-white">
                <Container className="flex flex-wrap items-center justify-between gap-5 py-8">
                    <div>
                        <p className="mb-2 text-sm font-medium text-gold">Love at Christmas</p>
                        <h1 className="text-4xl font-semibold tracking-tight">Admin Dashboard</h1>
                    </div>
                    <div className="flex min-w-0 flex-wrap items-center gap-3">
                        <span className="min-w-0 break-all text-sm text-[#e4ede4]">{admin?.full_name || admin?.email}</span>
                        <Button variant="secondary" onClick={handleLogout}>Logout</Button>
                    </div>
                </Container>
            </header>

            <Container className="grid min-w-0 gap-6 py-7 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-10">
                <nav aria-label="Dashboard sections" className="panel grid h-fit grid-cols-2 gap-2 p-2 sm:grid-cols-3 lg:sticky lg:top-20 lg:grid-cols-1">
                    {tabs.map(({ id, name, Icon }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={activeTab === id}
                            onClick={() => setActiveTab(id)}
                            className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold ${activeTab === id ? 'bg-evergreen text-white' : 'text-ink hover:bg-canvas'}`}
                        >
                            <Icon className="shrink-0" size={17} aria-hidden="true" />
                            {name}
                        </button>
                    ))}
                </nav>

                <section aria-label={tabs.find(tab => tab.id === activeTab)?.name} className="min-w-0">
                    <AnimatePresence initial={false} mode="wait">
                        <motion.div key={activeTab} variants={reduced ? fade : rise} initial="hidden" animate="visible" exit="exit">
                            <Suspense fallback={<Skeleton label="Loading dashboard section" />}>{renderActiveTab()}</Suspense>
                        </motion.div>
                    </AnimatePresence>
                </section>
            </Container>
        </div>
    );
};

export default AdminDashboard;
