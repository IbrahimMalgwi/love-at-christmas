// src/components/items/CategoryFilter.jsx
import React from 'react';
import { Button } from '../ui';

const CategoryFilter = ({ categories, selectedCategory, onCategoryChange }) => {
    return (
        <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
                <Button
                    key={category.value}
                    onClick={() => onCategoryChange(category.value)}
                    aria-pressed={selectedCategory === category.value}
                    variant={selectedCategory === category.value ? 'primary' : 'secondary'}
                >
                    {category.label}
                </Button>
            ))}
        </div>
    );
};

export default CategoryFilter;