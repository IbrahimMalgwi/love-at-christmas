import React from 'react';
import { Input, Select } from '../ui';

const FAQSearch = ({
                       searchTerm,
                       onSearchChange,
                       categories,
                       selectedCategory,
                       onCategoryChange
                   }) => {
    return (
        <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
                <Input aria-label="Search FAQs"
                    type="text"
                    placeholder="Search FAQs..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                />
            </div>
            <div className="w-full md:w-64">
                <Select aria-label="Filter by category"
                    value={selectedCategory}
                    onChange={(e) => onCategoryChange(e.target.value)}
                >
                    {categories.map((category) => (
                        <option key={category.value} value={category.value}>
                            {category.label}
                        </option>
                    ))}
                </Select>
            </div>
        </div>
    );
};

export default FAQSearch;