import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';

const HeroSection = () => {
    return (
        <section className="relative isolate overflow-hidden bg-evergreen text-white">
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#466d51,transparent_62%),linear-gradient(132deg,#102e26,#123d32_65%,#205144)]" />
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr] lg:py-28">
                <div className="home-hero-copy">
                    <p className="mb-5 flex items-center gap-2 text-sm font-semibold text-gold">
                        <Sparkles aria-hidden="true" size={18} /> Christmas outreach in Sabo, Lagos
                    </p>
                    <h1 className="max-w-2xl text-[clamp(3.2rem,8.7vw,7.25rem)] font-semibold leading-[0.94] tracking-tight">
                        Love at <em className="text-gold">Christmas</em>
                    </h1>
                    <p className="my-7 max-w-lg text-base leading-relaxed text-[#e4ede4] sm:text-lg">
                        Join Foursquare Gospel Church Sabo in sharing the joy of Jesus and bringing practical support to families this Christmas.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Link className="action action-primary" to="/donate">Make a donation <ArrowUpRight aria-hidden="true" size={16} /></Link>
                        <Link className="action action-secondary" to="/register">Register</Link>
                    </div>
                </div>
                <div aria-hidden="true" className="relative mx-auto grid aspect-square w-full max-w-[18rem] place-items-center rounded-full border border-[#eac879]/30 bg-white/5 sm:max-w-[22rem]">
                    <div className="absolute inset-[11%] rounded-full border border-[#eac879]/30" />
                    <div className="absolute inset-[22%] rounded-full border border-[#eac879]/30" />
                    <img width="120" height="120" src="/logo.webp" alt="" className="w-24 sm:w-32" />
                    <div className="home-hero-sparkle absolute right-[10%] top-[14%] text-gold">
                        <Sparkles size={32} />
                    </div>
                    <Sparkles className="absolute bottom-[20%] left-[8%] text-gold" size={20} />
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
