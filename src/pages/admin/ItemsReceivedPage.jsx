// src/pages/admin/ItemsReceivedPage.jsx
import { Skeleton } from '../../components/ui';
import React, { useState, useEffect } from 'react';
import { firestoreService, collections } from '../../services/firestore';

const ItemsReceivedPage = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const data = await firestoreService.getAll(collections.ITEMS_RECEIVED);
            setItems(data || []);
        } catch (error) {
            console.error('Error fetching items:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Skeleton label="Loading items" />
            </div>
        );
    }

    return (
        <div className="admin-workspace min-w-0">
            <h1 className="text-2xl font-bold mb-6">Items Received</h1>
            <div className="ledger-scroll panel">
                <table role="table" className="ledger min-w-full divide-y divide-line">
                    <thead className="bg-canvas">
                    <tr role="row">
                        <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Item</th>
                        <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Quantity</th>
                        <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Date Received</th>
                        <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Donor</th>
                    </tr>
                    </thead>
                    <tbody className="bg-surface divide-y divide-line">
                    {items.map((item) => (
                        <tr role="row" key={item.id}>
                            <td role="cell" data-label="Item" className="px-6 py-4 whitespace-nowrap">{item.item_name}</td>
                            <td role="cell" data-label="Quantity" className="px-6 py-4 whitespace-nowrap">{item.quantity}</td>
                            <td role="cell" data-label="Date Received" className="px-6 py-4 whitespace-nowrap">
                                {new Date(item.received_date?.toDate()).toLocaleDateString()}
                            </td>
                            <td role="cell" data-label="Donor" className="px-6 py-4 whitespace-nowrap">{item.donor_name || 'Anonymous'}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                {items.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-muted">No items received yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ItemsReceivedPage;