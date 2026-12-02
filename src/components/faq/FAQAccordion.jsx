import React, { useId, useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Reveal } from '../ui';
import { quick } from '../../lib/motion';

const FAQAccordion = ({ faqs }) => {
    const [openIndex, setOpenIndex] = useState(null);
    const id = useId();
    const reduced = useReducedMotion();

    const toggleAccordion = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="space-y-3">
            {faqs.map((faq, index) => {
                const isOpen = openIndex === index;
                const answerId = id + '-' + index;
                return (
                    <Reveal key={faq.id} className="rounded-xl border border-line bg-surface">
                        <h3>
                            <button type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => toggleAccordion(index)} className="flex w-full items-center justify-between gap-4 rounded-xl p-4 text-left text-lg font-semibold">
                                {faq.question}
                                <ChevronDown aria-hidden="true" className={`shrink-0 text-cranberry motion-safe:transition-transform ${isOpen ? 'rotate-180' : ''}`} size={20} />
                            </button>
                        </h3>
                        <div id={answerId}>
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div initial={{ opacity: 0, height: reduced ? 'auto' : 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: reduced ? 'auto' : 0 }} transition={quick} className="overflow-hidden">
                                        <p className="px-4 pb-4 leading-relaxed text-muted">{faq.answer}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </Reveal>
                );
            })}
        </div>
    );
};

export default FAQAccordion;
