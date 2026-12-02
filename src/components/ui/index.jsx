import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { fade, press, rise, viewport } from '../../lib/motion';

const MotionLink = motion.create(Link);

export function Button({ to, variant = 'primary', className = '', ...props }) {
    const Element = to ? MotionLink : motion.button;
    const appearance = variant === 'secondary' ? 'action-secondary' : 'action-primary';
    return <Element {...press} {...(to ? { to } : { type: 'button' })} className={`action ${appearance} ${className}`} {...props} />;
}

export function Card({ className = '', ...props }) {
    return <div className={`panel ${className}`} {...props} />;
}

export function Input(props) {
    return <input {...props} className={`control ${props.className || ''}`} />;
}

export function Select(props) {
    return <select {...props} className={`control ${props.className || ''}`} />;
}

export function Badge({ className = '', ...props }) {
    return <span className={`inline-flex rounded-full border border-line bg-canvas px-3 py-1 text-xs font-semibold ${className}`} {...props} />;
}

export function Skeleton({ label = 'Loading', className = '' }) {
    return <div role="status" aria-label={label} className={`skeleton min-h-24 w-full ${className}`} />;
}

export function SectionHeading({ title, description, as: Element = 'h2' }) {
    return (
        <div className="mb-8 max-w-2xl">
            <Element className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</Element>
            {description && <p className="mt-3 leading-relaxed text-muted">{description}</p>}
        </div>
    );
}

export function Container({ as: Element = 'div', className = '', ...props }) {
    return <Element className={`mx-auto w-full max-w-7xl px-4 sm:px-8 ${className}`} {...props} />;
}

export function Reveal(props) {
    const reduced = useReducedMotion();
    return <motion.div variants={reduced ? fade : rise} initial="hidden" whileInView="visible" viewport={viewport} {...props} />;
}

export function Modal({ children, label, onClose, onKeyDown, className = '' }) {
    const dialogRef = useRef(null);
    useEffect(() => {
        const dialog = dialogRef.current;
        const opener = document.activeElement;
        dialog.showModal();
        return () => {
            dialog.close();
            opener?.focus();
        };
    }, []);

    return (
        <dialog ref={dialogRef} aria-label={label} onKeyDown={onKeyDown} onCancel={event => {
            event.preventDefault();
            onClose();
        }} className={`panel m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto p-5 text-ink backdrop:bg-black/65 backdrop:backdrop-blur-sm ${className}`}>
            <Button variant="secondary" className="mb-3 ml-auto flex w-fit" aria-label="Close dialog" onClick={onClose}><X size={18} /></Button>
            {children}
        </dialog>
    );
}
