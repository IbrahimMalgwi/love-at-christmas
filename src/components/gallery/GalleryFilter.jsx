import React from 'react';
import { Input, Select } from '../ui';

const GalleryFilter = ({ categories, selectedCategory, onCategoryChange, onSearch }) => {
    return (
        <div className="bg-surface p-4 rounded-panel shadow-panel mb-6">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <Input aria-label="Search images"
                        type="text"
                        placeholder="Search images..."
                        onChange={(e) => onSearch(e.target.value)}
                    />
                </div>
                <div className="w-full md:w-48">
                    <Select aria-label="Filter by category"
                        value={selectedCategory}
                        onChange={(e) => onCategoryChange(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        {categories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </Select>
                </div>
            </div>
        </div>
    );
};

export default GalleryFilter;