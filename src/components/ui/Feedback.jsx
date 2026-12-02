import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Button, Modal } from './index';
import { fade } from '../../lib/motion';

const FeedbackContext = createContext(null);

export function useFeedback() {
    return useContext(FeedbackContext);
}

export function FeedbackProvider({ children }) {
    const [toast, setToast] = useState(null);
    const [confirmation, setConfirmation] = useState(null);
    const pending = useRef(null);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 5000);
        return () => clearTimeout(timer);
    }, [toast]);

    const notify = message => setToast({ message });
    const confirmAction = message => {
        if (pending.current) return Promise.resolve(false);
        return new Promise(resolve => {
            pending.current = resolve;
            setConfirmation(message);
        });
    };
    const finish = confirmed => {
        const resolve = pending.current;
        pending.current = null;
        setConfirmation(null);
        resolve?.(confirmed);
    };

    return (
        <FeedbackContext.Provider value={{ notify, confirmAction }}>
            {children}
            <AnimatePresence>
                {toast && (
                    <motion.div role="status" variants={fade} initial="hidden" animate="visible" exit="exit" className="panel fixed bottom-4 right-4 z-[70] flex max-w-[calc(100%-2rem)] items-center gap-3 p-4 text-sm text-ink">
                        <p className="break-words">{toast.message}</p>
                        <Button variant="secondary" onClick={() => setToast(null)}>Dismiss</Button>
                    </motion.div>
                )}
            </AnimatePresence>
            {confirmation && (
                <Modal label="Confirm deletion" onClose={() => finish(false)}>
                    <h2 className="text-xl font-semibold">Confirm deletion</h2>
                    <p className="mt-3 text-muted">{confirmation}</p>
                    <div className="mt-6 flex flex-wrap justify-end gap-3">
                        <Button variant="secondary" onClick={() => finish(false)}>Cancel</Button>
                        <Button onClick={() => finish(true)}>Delete</Button>
                    </div>
                </Modal>
            )}
        </FeedbackContext.Provider>
    );
}
