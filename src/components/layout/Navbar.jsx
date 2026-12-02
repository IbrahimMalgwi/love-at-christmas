import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { fade, rise, stagger } from '../../lib/motion';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const toggleRef = useRef(null);
    const reduced = useReducedMotion();
    const location = useLocation();
    const { isAdmin, signOut } = useAuth();

    // Base navigation items for all users
    const baseNavItems = [
        { name: 'Home', path: '/' },
        { name: 'Donate', path: '/donate' },
        { name: 'Register', path: '/register' },
        { name: 'Gallery', path: '/gallery' },
        { name: 'FAQ', path: '/faq' },
    ];

    // Add Items Needed only for admin users
    const navItems = isAdmin
        ? [
            ...baseNavItems.slice(0, 1), // Home
            { name: 'Items Needed', path: '/items' },
            ...baseNavItems.slice(1) // Rest of the items
        ]
        : baseNavItems;

    const isActive = (path) => location.pathname === path;

    const handleLogout = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    return (
        <nav aria-label="Main navigation" className="sticky top-0 z-50 border-b border-line bg-surface [background:color-mix(in_srgb,var(--surface)_90%,transparent)] shadow-panel backdrop-blur-md" onKeyDown={event => {
            if (event.key === 'Escape' && isOpen) {
                setIsOpen(false);
                toggleRef.current?.focus();
            }
        }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex-shrink-0 flex items-center">
                            <img
                                src="/logo.webp" width="40" height="40"
                                alt="Love at Christmas Logo"
                                className="h-10 w-10 object-contain"
                                onError={(e) => {
                                    // Fallback if logo doesn't exist
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                            />
                            {/* Fallback: Text-based logo */}
                            <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-lg hidden">
                                LAC
                            </div>
                            <span className="ml-2 font-display text-lg font-bold text-ink sm:text-xl">
                                Love at Christmas
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-2">
                        {navItems.map((item) => (
                            <Link
                                key={item.name}
                                to={item.path}
                                aria-current={isActive(item.path) ? 'page' : undefined}
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                    isActive(item.path)
                                        ? 'text-cranberry border-b-2 border-red-600'
                                        : 'text-ink hover:text-cranberry'
                                }`}
                            >
                                {item.name}
                            </Link>
                        ))}

                        {/* Admin Login/Logout */}
                        {isAdmin ? (
                            <div className="flex items-center space-x-4">
                                <Link
                                    to="/admin/dashboard"
                                    className="px-3 py-2 rounded-md text-sm font-medium text-cranberry hover:text-cranberry border border-line hover:bg-canvas transition-colors"
                                >
                                    Admin Dashboard
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="px-3 py-2 rounded-md text-sm font-medium text-ink hover:text-cranberry transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/admin/login"
                                className="px-3 py-2 rounded-md text-sm font-medium text-ink hover:text-cranberry transition-colors border border-line hover:border-red-300"
                            >
                                Admin Login
                            </Link>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="lg:hidden flex items-center">
                        <button
                            ref={toggleRef}
                            aria-expanded={isOpen}
                            aria-controls={isOpen ? 'mobile-menu' : undefined}
                            aria-label={isOpen ? 'Close menu' : 'Open menu'}
                            onClick={() => setIsOpen(!isOpen)}
                            className="action action-secondary !px-3"
                        >
                            {isOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                {isOpen && (
                    <motion.div id="mobile-menu" className="lg:hidden" variants={reduced ? fade : rise} initial="hidden" animate="visible" exit="exit">
                        <motion.div variants={stagger} className="max-h-[75dvh] space-y-1 overflow-y-auto border-t border-line px-2 pb-3 pt-2">
                            {navItems.map((item) => (
                                <motion.div key={item.name} variants={reduced ? fade : rise}><Link
                                    to={item.path}
                                aria-current={isActive(item.path) ? 'page' : undefined}
                                    onClick={() => setIsOpen(false)}
                                    className={`block px-3 py-2 rounded-md text-base font-medium ${
                                        isActive(item.path)
                                            ? 'text-cranberry bg-canvas'
                                            : 'text-ink hover:text-cranberry hover:bg-canvas'
                                    }`}
                                >
                                    {item.name}
                                </Link></motion.div>
                            ))}

                            {/* Mobile Admin Login/Logout */}
                            <div className="border-t border-line pt-2">
                                {isAdmin ? (
                                    <>
                                        <Link
                                            to="/admin/dashboard"
                                            onClick={() => setIsOpen(false)}
                                            className="block px-3 py-2 rounded-md text-base font-medium text-cranberry bg-canvas hover:bg-canvas"
                                        >
                                            Admin Dashboard
                                        </Link>
                                        <button
                                            onClick={() => {
                                                handleLogout();
                                                setIsOpen(false);
                                            }}
                                            className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-ink hover:text-cranberry hover:bg-canvas"
                                        >
                                            Logout
                                        </button>
                                    </>
                                ) : (
                                    <Link
                                        to="/admin/login"
                                        onClick={() => setIsOpen(false)}
                                        className="block px-3 py-2 rounded-md text-base font-medium text-ink hover:text-cranberry hover:bg-canvas border border-line"
                                    >
                                        Admin Login
                                    </Link>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
                </AnimatePresence>
            </div>
        </nav>
    );
};

export default Navbar;