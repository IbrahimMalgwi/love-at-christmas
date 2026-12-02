import React, { useState } from 'react';

import { AnimatePresence, m as motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { Button, Card } from '../ui';
import { fade } from '../../lib/motion';

const BankDetailsCard = () => {
    const [copied, setCopied] = useState(false);

    const bankDetails = {
        accountNumber: '1010761266',
        accountName: 'Sabo Foursquare Gospel Church',
        bankName: 'Zenith Bank PLC',
        description: 'Love at Christmas'
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Card className="p-4 sm:p-8">
            <h2 className="text-3xl font-bold text-ink mb-8 text-center">Bank Transfer Details</h2>

            <div className="space-y-6 max-w-md mx-auto">
                <div className="border-2 border-line rounded-xl p-4 bg-canvas sm:p-6">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-lg font-medium text-ink">Account Number</span>
                        <Button variant="secondary"
                            onClick={() => copyToClipboard(bankDetails.accountNumber)}
                            aria-label={copied ? "Account number copied" : "Copy account number"}
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span key={String(copied)} variants={fade} initial="hidden" animate="visible" exit="exit" className="flex items-center gap-1">
                                    {copied ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
                                    {copied ? 'Copied!' : 'Copy'}
                                </motion.span>
                            </AnimatePresence>
                        </Button>
                        <span role="status" className="sr-only">{copied ? 'Account number copied' : ''}</span>
                    </div>
                    <div className="text-2xl font-bold text-ink font-mono tracking-wider">
                        {bankDetails.accountNumber}
                    </div>
                </div>

                <div className="border-2 border-line rounded-xl p-4 bg-canvas sm:p-6">
                    <div className="text-lg font-medium text-ink mb-3">Account Name</div>
                    <div className="text-2xl font-bold text-ink">{bankDetails.accountName}</div>
                </div>

                <div className="border-2 border-line rounded-xl p-4 bg-canvas sm:p-6">
                    <div className="text-lg font-medium text-ink mb-3">Bank Name</div>
                    <div className="text-2xl font-bold text-ink">{bankDetails.bankName}</div>
                </div>

                <div className="border-2 border-line rounded-xl p-4 bg-canvas sm:p-6">
                    <div className="text-lg font-medium text-ink mb-3">Description/narration</div>
                    <div className="text-2xl font-bold text-ink">{bankDetails.description}</div>
                </div>
            </div>

            {/* Important Note */}
            <div className="mt-8 p-4 bg-yellow-50 border border-yellow-300 rounded-lg text-center">
                <p className="text-yellow-800 text-lg">
                    💡 <strong>Important:</strong> Please include <span className="font-bold text-cranberry">"Love at Christmas"</span> as your transfer description/narration
                </p>
            </div>
        </Card>
    );
};

export default BankDetailsCard;