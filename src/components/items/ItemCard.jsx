// src/components/items/ItemCard.jsx
import React from 'react';
import { Badge, Reveal } from '../ui';
import { press } from '../../lib/motion';
import ProgressBar from './ProgressBar';

const ItemCard = ({ item }) => {
    const quantityRemaining = item.quantity_needed - item.quantity_received;
    const progress = (item.quantity_received / item.quantity_needed) * 100;
    const valueNeeded = item.quantity_needed * item.unit_price;
    // const valueReceived = item.quantity_received * item.unit_price;

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'food_items': return '🍚';
            case 'shoes': return '👟';
            case 'publicity': return '📢';
            case 'logistics': return '🚚';
            case 'cloths': return '👕';
            case 'ambiance': return '🎨';
            case 'registration': return '📝';
            case 'refreshment': return '🥤';
            default: return '📦';
        }
    };

    const formatCategoryName = (category) => {
        return category.split('_').map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    return (
        <Reveal {...press} className="panel h-full overflow-hidden">
            <div className="p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center space-x-3">
                        <span className="text-2xl">{getCategoryIcon(item.category)}</span>
                        <h3 className="text-xl font-semibold text-ink">{item.item_name}</h3>
                    </div>
                    <Badge className="capitalize">
                        {formatCategoryName(item.category)}
                    </Badge>
                </div>

                {/* Description */}
                {item.description && (
                    <div className="mb-4">
                        <p className="text-muted text-sm">{item.description}</p>
                    </div>
                )}

                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted">Quantity Needed:</span>
                        <span className="font-semibold">{item.quantity_needed.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted">Quantity Received:</span>
                        <span className="font-semibold text-cranberry">{item.quantity_received.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted">Remaining:</span>
                        <span className="font-semibold text-cranberry">{quantityRemaining.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted">Unit Price:</span>
                        <span className="font-semibold">₦{item.unit_price?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold border-t pt-2">
                        <span className="text-ink">Total Amount:</span>
                        <span>₦{valueNeeded.toLocaleString()}</span>
                    </div>
                </div>

                <div className="mt-4">
                    <ProgressBar progress={progress} />
                    <div className="text-xs text-muted text-center mt-1">
                        {progress.toFixed(1)}% Complete
                    </div>
                </div>
            </div>
        </Reveal>
    );
};

export default ItemCard;