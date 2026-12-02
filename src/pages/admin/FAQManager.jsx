import React, { useState, useEffect } from 'react';
import { Modal, Skeleton } from '../../components/ui';
import { useFeedback } from '../../components/ui/Feedback';
import { firestoreService, collections } from '../../services/firestore';

const FAQManager = () => {
    const { notify, confirmAction } = useFeedback();
    const [faqs, setFaqs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingFaq, setEditingFaq] = useState(null);
    const [formData, setFormData] = useState({
        question: '',
        answer: '',
        category: '',
        order: ''
    });

    const categories = [
        { value: 'general', label: 'General' },
        { value: 'donations', label: 'Donations' },
        { value: 'volunteering', label: 'Volunteering' },
        { value: 'participation', label: 'Participation' }
    ];

    useEffect(() => {
        fetchFAQs();
    }, []);

    const fetchFAQs = async () => {
        try {
            const data = await firestoreService.getAll(collections.FAQS);
            setFaqs(data || []);
        } catch (error) {
            console.error('Error fetching FAQs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const faqData = {
                ...formData,
                order: parseInt(formData.order) || 0
            };

            if (editingFaq) {
                await firestoreService.update(collections.FAQS, editingFaq.id, faqData);
            } else {
                await firestoreService.add(collections.FAQS, faqData);
            }

            resetForm();
            fetchFAQs();
        } catch (error) {
            console.error('Error saving FAQ:', error);
            notify('Failed to save FAQ: ' + error.message);
        }
    };

    const resetForm = () => {
        setFormData({
            question: '',
            answer: '',
            category: '',
            order: ''
        });
        setEditingFaq(null);
        setShowForm(false);
    };

    const handleEdit = (faq) => {
        setEditingFaq(faq);
        setFormData({
            question: faq.question,
            answer: faq.answer,
            category: faq.category,
            order: faq.order?.toString() || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!await confirmAction('Are you sure you want to delete this FAQ?')) return;

        try {
            await firestoreService.delete(collections.FAQS, id);
            fetchFAQs();
        } catch (error) {
            console.error('Error deleting FAQ:', error);
            notify('Failed to delete FAQ: ' + error.message);
        }
    };

    if (loading) {
        return <Skeleton label="Loading FAQs" />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="text-2xl font-bold text-ink">FAQ Management</h2>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-[#9f2345] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#811939]"
                >
                    Add New FAQ
                </button>
            </div>

            {/* Add/Edit Form */}
            {showForm && (
                <Modal label={editingFaq ? "Edit FAQ" : "Add FAQ"} onClose={resetForm}>
                    <h3 className="text-lg font-semibold mb-4">
                        {editingFaq ? 'Edit FAQ' : 'Add New FAQ'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="faqmanager-category" className="block text-sm font-medium text-ink mb-1">
                                Category
                            </label>
                            <select id="faqmanager-category"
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
                            <label htmlFor="faqmanager-question" className="block text-sm font-medium text-ink mb-1">
                                Question
                            </label>
                            <input id="faqmanager-question"
                                type="text"
                                value={formData.question}
                                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                                className="w-full border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="faqmanager-answer" className="block text-sm font-medium text-ink mb-1">
                                Answer
                            </label>
                            <textarea id="faqmanager-answer"
                                value={formData.answer}
                                onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                                rows={4}
                                className="w-full border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="faqmanager-order" className="block text-sm font-medium text-ink mb-1">
                                Order
                            </label>
                            <input id="faqmanager-order"
                                type="number"
                                value={formData.order}
                                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                                className="w-full border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                                min="0"
                            />
                        </div>

                        <div className="flex justify-end space-x-3">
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
                                {editingFaq ? 'Update FAQ' : 'Add FAQ'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* FAQs List */}
            <div className="panel overflow-hidden">
                <div className="ledger-scroll">
                    <table role="table" className="ledger min-w-full divide-y divide-line">
                        <thead className="bg-canvas">
                        <tr role="row">
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Question
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Category
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Order
                            </th>
                            <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="bg-surface divide-y divide-line">
                        {faqs.map((faq) => (
                            <tr role="row" key={faq.id} className="hover:bg-canvas">
                                <td role="cell" data-label="Question" className="px-6 py-4">
                                    <div className="text-sm font-medium text-ink">{faq.question}</div>
                                    <div className="text-sm text-muted mt-1 line-clamp-2">{faq.answer}</div>
                                </td>
                                <td role="cell" data-label="Category" className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 capitalize">
                      {faq.category}
                    </span>
                                </td>
                                <td role="cell" data-label="Order" className="px-6 py-4 whitespace-nowrap text-sm text-ink">
                                    {faq.order || 0}
                                </td>
                                <td role="cell" data-label="Actions" className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                    <button
                                        onClick={() => handleEdit(faq)}
                                        className="text-cranberry hover:text-ink"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(faq.id)}
                                        className="text-cranberry hover:text-red-900"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
                {faqs.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-muted">No FAQs found. Add your first FAQ to get started.</div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FAQManager;