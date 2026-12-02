import React from 'react';
import { m as motion, useReducedMotion } from 'framer-motion';
import { entrance, viewport } from '../../lib/motion';

const ProgressBar = ({ progress }) => {
    const reduced = useReducedMotion();
    const percent = Math.max(0, Math.min(Number(progress) || 0, 100));
    return (
        <div role="progressbar" aria-label="Collection progress" aria-valuenow={percent} className="h-2.5 overflow-hidden rounded-full bg-line">
            <motion.div className="h-full origin-left rounded-full bg-[#9f2345] dark:bg-gold"
                initial={{ scaleX: reduced ? percent / 100 : 0 }}
                whileInView={{ scaleX: percent / 100 }}
                viewport={viewport}
                transition={reduced ? { duration: 0 } : entrance}
            />
        </div>
    );
};

export default ProgressBar;
