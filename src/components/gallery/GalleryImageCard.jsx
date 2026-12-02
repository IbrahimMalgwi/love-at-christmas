import React from 'react';

import { m as motion } from 'framer-motion';
import { Card } from '../ui';

const GalleryImageCard = ({ image, onEdit, onDelete, isAdmin = false, onOpen }) => {
    const photo = (
        <motion.img
            layoutId={onOpen ? 'gallery-photo-' + image.id : undefined}
            src={image.image_url}
            alt={image.title || image.description || 'Love at Christmas outreach'}
            loading="lazy"
            width="640"
            height="420"
            className="aspect-[8/5] w-full object-cover"
        />
    );

    return (
        <Card className="h-full overflow-hidden">
            {onOpen ? (
                <button type="button" onClick={onOpen} className="block w-full focus-visible:outline-offset-[-4px]" aria-label={`View ${image.title || 'outreach photo'}`}>
                    {photo}
                </button>
            ) : photo}
            <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">{image.title}</h3>
                <p className="text-muted text-sm mb-3">{image.description}</p>
                {isAdmin && (
                    <div className="flex space-x-2">
                        <button
                            onClick={() => onEdit(image)}
                            className="px-3 py-1 bg-evergreen text-white rounded-xl hover:bg-[#205144] text-sm"
                        >
                            Edit
                        </button>
                        <button
                            onClick={() => onDelete(image.id)}
                            className="px-3 py-1 bg-[#9f2345] text-white rounded-xl hover:bg-[#811939] text-sm"
                        >
                            Delete
                        </button>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default GalleryImageCard;