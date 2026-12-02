import React, { useEffect, useRef } from 'react';
import { animate, m as motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

export default function AnimatedNumber({ value }) {
    const element = useRef(null);
    const visible = useInView(element, { once: true });
    const reduced = useReducedMotion();
    const current = useMotionValue(0);
    const display = useTransform(current, number => Math.round(number).toLocaleString());

    useEffect(() => {
        if (reduced) {
            current.set(value);
        } else if (visible) {
            const animation = animate(current, value, { duration: 0.75, ease: 'easeOut' });
            return () => animation.stop();
        }
    }, [current, reduced, value, visible]);

    return <span ref={element}><span className="sr-only">{value.toLocaleString()}</span><motion.span aria-hidden="true">{display}</motion.span></span>;
}
