// src/App.js - CLEANED VERSION
import React, { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HeroSection from './components/home/HeroSection';
import ProtectedRoute from './components/common/ProtectedRoute';
import { AnimatePresence, LazyMotion, MotionConfig, m as motion, useReducedMotion } from 'framer-motion';
import { Button, Container, SectionHeading, Skeleton } from './components/ui';
import { FeedbackProvider } from './components/ui/Feedback';
import { fade, rise } from './lib/motion';

const HomePage = lazy(() => import('./pages/HomePage'));
const ItemsNeededPage = lazy(() => import('./pages/ItemsNeededPage'));
const DonationPage = lazy(() => import('./pages/DonationPage'));
const RegistrationPage = lazy(() => import('./pages/RegistrationPage'));
const FAQPage = lazy(() => import('./pages/FAQPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const GalleryManager = lazy(() => import('./pages/admin/GalleryManager'));

function RouteContent() {
    const location = useLocation();
    const reduced = useReducedMotion();
    return (
        <AnimatePresence initial={false}>
            <motion.div key={location.pathname} variants={reduced ? fade : rise} initial="hidden" animate="visible" exit="exit">
                <Suspense fallback={<Container className="py-12"><Skeleton label="Loading page" /></Container>}>
                    <Routes location={location}>
                        <Route path="/" element={
                            <>
                                <HeroSection />
                                <Suspense fallback={null}><HomePage /></Suspense>
                            </>
                        } />
                        <Route path="/items" element={<ItemsNeededPage />} />
                        <Route path="/donate" element={<DonationPage />} />
                        <Route path="/register" element={<RegistrationPage />} />
                        <Route path="/faq" element={<FAQPage />} />
                        <Route path="/gallery" element={<GalleryPage />} />
                        <Route path="/admin/login" element={<AdminLogin />} />
                        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
                        <Route path="/admin/gallery" element={<ProtectedRoute><GalleryManager /></ProtectedRoute>} />
                        <Route path="*" element={
                            <Container className="py-24">
                                <SectionHeading as="h1" title="Page not found" description="The page you were looking for may have moved." />
                                <Button to="/">Back to home</Button>
                            </Container>
                        } />
                    </Routes>
                </Suspense>
            </motion.div>
        </AnimatePresence>
    );
}

function SiteLayout() {
    const { pathname } = useLocation();
    const showNavigation = pathname.replace(/\/$/, '').toLowerCase() !== '/admin/login';
    return (
        <div className="flex min-h-screen flex-col bg-canvas">
            <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-surface focus:p-3">Skip to content</a>
            {showNavigation && <Navbar />}
            <main id="content" className="min-w-0 flex-1"><RouteContent /></main>
            {showNavigation && <Footer />}
        </div>
    );
}

const loadMotionFeatures = () => import('./lib/motionFeatures').then(module => module.default);

function App() {
    return (
        <AuthProvider>
            <MotionConfig reducedMotion="user">
                <LazyMotion features={loadMotionFeatures}>
                    <FeedbackProvider><SiteLayout /></FeedbackProvider>
                </LazyMotion>
            </MotionConfig>
        </AuthProvider>
    );
}

export default App;