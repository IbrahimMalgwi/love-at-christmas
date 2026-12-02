import React, { useState, useEffect } from 'react';
import { Modal, Skeleton } from '../../components/ui';
import { useFeedback } from '../../components/ui/Feedback';
import { firestoreService, collections } from '../../services/firestore';

const ItemsManager = () => {
    const { notify, confirmAction } = useFeedback();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [bulkUpdate, setBulkUpdate] = useState(false);
    const [selectedItems, setSelectedItems] = useState([]);
    const [formData, setFormData] = useState({
        category: '',
        item_name: '',
        quantity_needed: '',
        quantity_received: '0',
        unit_price: '',
        description: ''
    });

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const categories = [
        { value: 'food_items', label: 'Food Items' },
        { value: 'shoes', label: 'Shoes' },
        { value: 'publicity', label: 'Publicity' },
        { value: 'logistics', label: 'Logistics' },
        { value: 'cloths', label: 'Cloths' },
        { value: 'ambiance', label: 'Ambiance' },
        { value: 'registration', label: 'Registration' },
        { value: 'refreshment', label: 'Refreshment' }
    ];

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const data = await firestoreService.getAll(collections.ITEMS_INVENTORY);
            setItems(data || []);
        } catch (error) {
            console.error('Error fetching items:', error);
        } finally {
            setLoading(false);
        }
    };

    // Pagination functions
    const getCurrentItems = () => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return items.slice(startIndex, endIndex);
    };

    const totalPages = () => {
        return Math.ceil(items.length / itemsPerPage);
    };

    const goToPage = (page) => {
        setCurrentPage(page);
    };

    const nextPage = () => {
        if (currentPage < totalPages()) {
            setCurrentPage(currentPage + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const PaginationControls = () => {
        const totalPagesCount = totalPages();

        if (totalPagesCount <= 1) return null;

        return (
            <div className="flex items-center justify-between border-t border-line bg-surface px-4 py-3 sm:px-6">
                <div className="flex flex-1 justify-between sm:hidden">
                    <button
                        onClick={prevPage}
                        disabled={currentPage === 1}
                        className="relative inline-flex items-center rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-canvas disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Previous
                    </button>
                    <button
                        onClick={nextPage}
                        disabled={currentPage === totalPagesCount}
                        className="relative ml-3 inline-flex items-center rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-canvas disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </button>
                </div>
                <div className="hidden sm:flex sm:flex-1 sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                    <div>
                        <p className="text-sm text-ink">
                            Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                            <span className="font-medium">
                                {Math.min(currentPage * itemsPerPage, items.length)}
                            </span>{' '}
                            of <span className="font-medium">{items.length}</span> results
                        </p>
                    </div>
                    <div>
                        <nav className="isolate flex flex-wrap gap-1 rounded-lg" aria-label="Pagination">
                            <button
                                onClick={prevPage}
                                disabled={currentPage === 1}
                                className="relative inline-flex items-center rounded-l-md px-2 py-2 text-muted ring-1 ring-inset ring-line hover:bg-canvas focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span className="sr-only">Previous</span>
                                &larr;
                            </button>

                            {/* Page numbers */}
                            {Array.from({ length: totalPagesCount }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => goToPage(page)}
                                    aria-current={currentPage === page ? "page" : undefined}
                                    className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                                        currentPage === page
                                            ? 'z-10 bg-[#9f2345] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600'
                                            : 'text-ink ring-1 ring-inset ring-line hover:bg-canvas focus:z-20 focus:outline-offset-0'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                onClick={nextPage}
                                disabled={currentPage === totalPagesCount}
                                className="relative inline-flex items-center rounded-r-md px-2 py-2 text-muted ring-1 ring-inset ring-line hover:bg-canvas focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span className="sr-only">Next</span>
                                &rarr;
                            </button>
                        </nav>
                    </div>
                </div>
            </div>
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const itemData = {
                ...formData,
                quantity_needed: parseFloat(formData.quantity_needed),
                quantity_received: parseFloat(formData.quantity_received),
                unit_price: parseFloat(formData.unit_price)
            };

            if (editingItem) {
                await firestoreService.update(collections.ITEMS_INVENTORY, editingItem.id, itemData);
            } else {
                await firestoreService.add(collections.ITEMS_INVENTORY, itemData);
            }

            resetForm();
            fetchItems();
        } catch (error) {
            console.error('Error saving item:', error);
            notify('Failed to save item: ' + error.message);
        }
    };

    const resetForm = () => {
        setFormData({
            category: '',
            item_name: '',
            quantity_needed: '',
            quantity_received: '0',
            unit_price: '',
            description: ''
        });
        setEditingItem(null);
        setShowForm(false);
        setBulkUpdate(false);
        setSelectedItems([]);
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            category: item.category,
            item_name: item.item_name,
            quantity_needed: item.quantity_needed.toString(),
            quantity_received: item.quantity_received.toString(),
            unit_price: item.unit_price.toString(),
            description: item.description || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!await confirmAction('Are you sure you want to delete this item?')) return;

        try {
            await firestoreService.delete(collections.ITEMS_INVENTORY, id);
            fetchItems();
        } catch (error) {
            console.error('Error deleting item:', error);
            notify('Failed to delete item: ' + error.message);
        }
    };

    const updateQuantity = async (id, field, value) => {
        try {
            await firestoreService.update(collections.ITEMS_INVENTORY, id, {
                [field]: value
            });
            fetchItems();
        } catch (error) {
            console.error('Error updating quantity:', error);
            notify('Failed to update quantity: ' + error.message);
        }
    };

    const handleBulkUpdate = async () => {
        if (selectedItems.length === 0) {
            notify('Please select items to update');
            return;
        }

        const newQuantity = prompt('Enter new received quantity for selected items:');
        if (newQuantity === null) return;

        const quantity = parseFloat(newQuantity);
        if (isNaN(quantity) || quantity < 0) {
            notify('Please enter a valid number');
            return;
        }

        try {
            // Update each item individually since Firebase doesn't support bulk updates in the client SDK
            for (const itemId of selectedItems) {
                await firestoreService.update(collections.ITEMS_INVENTORY, itemId, {
                    quantity_received: quantity
                });
            }

            setSelectedItems([]);
            fetchItems();
            notify(`Updated ${selectedItems.length} items successfully`);
        } catch (error) {
            console.error('Error bulk updating:', error);
            notify('Failed to update items: ' + error.message);
        }
    };

    const toggleSelectItem = (id) => {
        setSelectedItems(prev =>
            prev.includes(id)
                ? prev.filter(itemId => itemId !== id)
                : [...prev, id]
        );
    };

    const selectAllItemsOnPage = () => {
        const currentItems = getCurrentItems();
        const allSelected = currentItems.every(item => selectedItems.includes(item.id));

        if (allSelected) {
            setSelectedItems(prev => prev.filter(id => !currentItems.some(item => item.id === id)));
        } else {
            const newSelected = [...new Set([...selectedItems, ...currentItems.map(item => item.id)])];
            setSelectedItems(newSelected);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <Skeleton label="Loading items" />
            </div>
        );
    }

    const currentItems = getCurrentItems();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="text-2xl font-bold text-ink">Items Management</h2>
                <div className="flex flex-wrap items-center gap-3">
                    {/* Items per page selector */}
                    <select
                        aria-label="Results per page"
                        value={itemsPerPage}
                        onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                        }}
                        className="border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                    >
                        <option value={5}>5 per page</option>
                        <option value={10}>10 per page</option>
                        <option value={25}>25 per page</option>
                        <option value={50}>50 per page</option>
                    </select>

                    <button
                        onClick={() => setBulkUpdate(!bulkUpdate)}
                        className={`px-4 py-2 rounded-lg font-medium ${
                            bulkUpdate
                                ? 'bg-[#123d32] text-white hover:bg-blue-700'
                                : 'bg-gray-600 text-white hover:bg-gray-700'
                        }`}
                    >
                        {bulkUpdate ? 'Cancel Bulk Update' : 'Bulk Update'}
                    </button>
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-[#9f2345] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#811939]"
                    >
                        Add New Item
                    </button>
                </div>
            </div>

            {/* Bulk Update Controls */}
            {bulkUpdate && (
                <div className="bg-canvas border border-line rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold text-ink">Bulk Update Mode</h3>
                            <p className="text-muted text-sm">
                                {selectedItems.length} item(s) selected on current page
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={selectAllItemsOnPage}
                                className="px-3 py-1 bg-[#123d32] text-white rounded text-sm hover:bg-blue-700"
                            >
                                {currentItems.every(item => selectedItems.includes(item.id)) ? 'Deselect Page' : 'Select Page'}
                            </button>
                            <button
                                onClick={handleBulkUpdate}
                                disabled={selectedItems.length === 0}
                                className="px-3 py-1 bg-[#123d32] text-white rounded text-sm hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Update Selected
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add/Edit Form */}
            {showForm && (
                <Modal label={editingItem ? "Edit item" : "Add item"} onClose={resetForm}>
                    <h3 className="text-lg font-semibold mb-4">
                        {editingItem ? 'Edit Item' : 'Add New Item'}
                    </h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="itemsmanager-category" className="block text-sm font-medium text-ink mb-1">
                                Category
                            </label>
                            <select id="itemsmanager-category"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="w-full border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                                required
                            >
                                <option value="">Select Category</option>
                                {categories.map(cat => (
                                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="itemsmanager-item-name" className="block text-sm font-medium text-ink mb-1">
                                Item Name
                            </label>
                            <input id="itemsmanager-item-name"
                                type="text"
                                value={formData.item_name}
                                onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                                className="w-full border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="itemsmanager-quantity-needed" className="block text-sm font-medium text-ink mb-1">
                                Quantity Needed
                            </label>
                            <input id="itemsmanager-quantity-needed"
                                type="number"
                                step="0.01"
                                value={formData.quantity_needed}
                                onChange={(e) => setFormData({ ...formData, quantity_needed: e.target.value })}
                                className="w-full border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                                required
                                min="0"
                            />
                        </div>

                        <div>
                            <label htmlFor="itemsmanager-unit-price" className="block text-sm font-medium text-ink mb-1">
                                Unit Price (₦)
                            </label>
                            <input id="itemsmanager-unit-price"
                                type="number"
                                step="0.01"
                                value={formData.unit_price}
                                onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
                                className="w-full border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                                required
                                min="0"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label htmlFor="itemsmanager-description" className="block text-sm font-medium text-ink mb-1">
                                Description
                            </label>
                            <textarea id="itemsmanager-description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                                rows="3"
                                placeholder="Optional description of the item..."
                            />
                        </div>

                        <div className="md:col-span-2 flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-4 py-2 border border-line rounded-lg text-ink hover:bg-canvas"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-[#9f2345] text-white rounded-lg hover:bg-[#811939]"
                            >
                                {editingItem ? 'Update Item' : 'Add Item'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Items Table */}
            <div className="panel overflow-hidden">
                <div className="ledger-scroll">
                    <table role="table" className="ledger min-w-full divide-y divide-line">
                        <thead className="bg-canvas">
                        <tr role="row">
                            {bulkUpdate && (
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    <input
                                        type="checkbox"
                                        checked={currentItems.length > 0 && currentItems.every(item => selectedItems.includes(item.id))}
                                        onChange={selectAllItemsOnPage}
                                        aria-label="Select all items on this page"
                                        className="rounded border-line text-cranberry focus:ring-red-500"
                                    />
                                </th>
                            )}
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Item
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Category
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Description
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Needed
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Received
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Unit Price
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Amount
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="bg-surface divide-y divide-line">
                        {currentItems.map((item) => {
                            const amount = (item.quantity_needed || 0) * (item.unit_price || 0);
                            const progress = (item.quantity_needed || 0) > 0
                                ? ((item.quantity_received || 0) / (item.quantity_needed || 1)) * 100
                                : 0;

                            return (
                                <tr role="row" key={item.id} className="hover:bg-canvas">
                                    {bulkUpdate && (
                                        <td role="cell" data-label="Select" className="px-6 py-4 whitespace-nowrap">
                                            <input
                                                type="checkbox"
                                                checked={selectedItems.includes(item.id)}
                                                onChange={() => toggleSelectItem(item.id)}
                                                className="rounded border-line text-cranberry focus:ring-red-500"
                                            />
                                        </td>
                                    )}
                                    <td role="cell" data-label="Item" className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-ink">{item.item_name}</div>
                                    </td>
                                    <td role="cell" data-label="Category" className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 capitalize">
                                            {item.category?.replace('_', ' ') || 'Uncategorized'}
                                        </span>
                                    </td>
                                    <td role="cell" data-label="Description" className="px-6 py-4">
                                        <div className="text-sm text-ink max-w-xs">
                                            {item.description || '-'}
                                        </div>
                                    </td>
                                    <td role="cell" data-label="Needed" className="px-6 py-4 whitespace-nowrap text-sm text-ink">
                                        {item.quantity_needed || 0}
                                    </td>
                                    <td role="cell" data-label="Received" className="px-6 py-4 whitespace-nowrap">
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={item.quantity_received || 0}
                                            onChange={(e) => updateQuantity(item.id, 'quantity_received', parseFloat(e.target.value) || 0)}
                                            className="w-24 border border-line rounded px-2 py-1 text-sm"
                                            min="0"
                                        />
                                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                                            <div
                                                className="bg-[#123d32] h-2 rounded-full"
                                                style={{ width: `${Math.min(progress, 100)}%` }}
                                            ></div>
                                        </div>
                                        <div className="text-xs text-muted text-center mt-1">
                                            {progress.toFixed(1)}%
                                        </div>
                                    </td>
                                    <td role="cell" data-label="Unit Price" className="px-6 py-4 whitespace-nowrap text-sm text-ink">
                                        ₦{item.unit_price?.toLocaleString() || 0}
                                    </td>
                                    <td role="cell" data-label="Amount" className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-ink">
                                        ₦{amount.toLocaleString()}
                                    </td>
                                    <td role="cell" data-label="Actions" className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                        <button
                                            onClick={() => handleEdit(item)}
                                            className="text-cranberry hover:text-ink"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="text-cranberry hover:text-red-900"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <PaginationControls />
            </div>

            {items.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-muted">No items found. Add your first item to get started.</div>
                </div>
            )}
        </div>
    );
};

export default ItemsManager;