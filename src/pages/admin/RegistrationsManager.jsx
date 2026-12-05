import React, { useState, useEffect, useMemo } from 'react';
import { Skeleton } from '../../components/ui';
import { useFeedback } from '../../components/ui/Feedback';
import { firestoreService, collections } from '../../services/firestore';

import { getOutreachYear, getRegistrationDate, getRegistrationYear, registrationIdentity } from '../../utils/registration';

function previousYearsById(records) {
    const seen = new Map();
    const history = new Map();
    for (const record of [...records].reverse()) {
        const identity = registrationIdentity(record);
        if (!identity) continue;
        const years = seen.get(identity) || [];
        history.set(record.id, years);
        const year = getRegistrationYear(record);
        seen.set(identity, [...new Set([...years, year ?? 'Unknown year'])]);
    }
    return history;
}

const RegistrationsManager = () => {
    const { notify, confirmAction } = useFeedback();
    const [activeTab, setActiveTab] = useState('volunteers');
    const [volunteers, setVolunteers] = useState([]);
    const [participants, setParticipants] = useState([]);
    const [selectedYear, setSelectedYear] = useState(() => String(getOutreachYear()));
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSex, setSelectedSex] = useState('all');
    const [selectedReligion, setSelectedReligion] = useState('all');
    const [selectedAgeGroup, setSelectedAgeGroup] = useState('all');
    const [loading, setLoading] = useState(true);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const availableYears = [...new Set([2025, 2026, getOutreachYear(), ...[...participants, ...volunteers].map(getRegistrationYear).filter(Boolean)])].sort((a, b) => b - a);
    const lowerSearch = searchTerm.trim().toLowerCase();
    const reportFilter = (records, fields) => records.filter(record => {
        const year = getRegistrationYear(record);
        return (selectedYear === 'all' || selectedYear === String(year ?? 'unknown')) &&
            (!lowerSearch || fields.some(field => String(record[field] ?? '').toLowerCase().includes(lowerSearch)));
    });
    const filteredVolunteers = reportFilter(volunteers, ['full_name', 'email', 'phone', 'church', 'role']);
    const filteredParticipants = reportFilter(participants, ['full_name', 'phone', 'address', 'religion', 'sex'])
        .filter(participant => {
            const sexMatches = selectedSex === 'all' ||
                String(participant.sex ?? '').toLowerCase() === selectedSex;
            const religionMatches = selectedReligion === 'all' ||
                String(participant.religion ?? '').toLowerCase() === selectedReligion.toLowerCase();
            const age = Number(participant.age);
            const hasValidAge = participant.age !== null &&
                participant.age !== undefined &&
                String(participant.age).trim() !== '' &&
                Number.isFinite(age);
            const ageMatches = selectedAgeGroup === 'all' ||
                (selectedAgeGroup === 'age11' && hasValidAge && age === 11) ||
                (selectedAgeGroup === 'age12to19' && hasValidAge && age >= 12 && age <= 19) ||
                (selectedAgeGroup === 'age20to35' && hasValidAge && age >= 20 && age <= 35) ||
                (selectedAgeGroup === 'age36plus' && hasValidAge && age >= 36) ||
                (selectedAgeGroup === 'age17below' && hasValidAge && age <= 17) ||
                (selectedAgeGroup === 'age18plus' && hasValidAge && age >= 18);

            return sexMatches && religionMatches && ageMatches;
        });
    const participantSexOptions = [...new Set(participants.map(participant => String(participant.sex ?? '').trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b));
    const participantReligionOptions = [...new Set(participants.map(participant => String(participant.religion ?? '').trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b));
    const hasParticipantFilters = selectedSex !== 'all' ||
        selectedReligion !== 'all' ||
        selectedAgeGroup !== 'all';
    const volunteerHistory = useMemo(() => previousYearsById(volunteers), [volunteers]);
    const participantHistory = useMemo(() => previousYearsById(participants), [participants]);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedYear, selectedSex, selectedReligion, selectedAgeGroup]);

    const fetchData = async () => {
        try {
            const [volunteersData, participantsData] = await Promise.all([
                firestoreService.getAll(collections.VOLUNTEERS, null),
                firestoreService.getAll(collections.PARTICIPANTS, null)
            ]);

            const newestFirst = (a, b) =>
                (getRegistrationYear(b) ?? 0) - (getRegistrationYear(a) ?? 0) ||
                (getRegistrationDate(b)?.getTime() ?? 0) - (getRegistrationDate(a)?.getTime() ?? 0) ||
                a.id.localeCompare(b.id);
            setVolunteers(volunteersData.sort(newestFirst));
            setParticipants(participantsData.sort(newestFirst));
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Pagination functions
    const getCurrentItems = () => {
        const items = activeTab === 'volunteers' ? filteredVolunteers : filteredParticipants;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return items.slice(startIndex, endIndex);
    };

    const totalPages = () => {
        const totalItems = activeTab === 'volunteers' ? filteredVolunteers.length : filteredParticipants.length;
        return Math.ceil(totalItems / itemsPerPage);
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
        const totalItems = activeTab === 'volunteers' ? filteredVolunteers.length : filteredParticipants.length;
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
                                {Math.min(currentPage * itemsPerPage, totalItems)}
                            </span>{' '}
                            of <span className="font-medium">{totalItems}</span> results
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

    const exportToCSV = (registrations, filename, history) => {
        const data = registrations.map(record => ({
            ...record,
            registration_year: getRegistrationYear(record) ?? '',
            previous_registration_years: (history.get(record.id) || []).join(', ')
        }));
        if (data.length === 0) {
            notify('No data to export');
            return;
        }

        const headers = [...new Set(data.flatMap(Object.keys))].filter(key => key !== 'id');
        const csvContent = [
            headers.join(','),
            ...data.map(row =>
                headers.map(header => {
                    const value = row[header] ?? '';
                    return `"${value.toString().replace(/"/g, '""')}"`;
                }).join(',')
            )
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}-${selectedYear}-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const deleteRegistration = async (type, id) => {
        if (!await confirmAction(`Are you sure you want to delete this ${type} registration?`)) return;

        try {
            const collectionName = type === 'volunteer' ? collections.VOLUNTEERS : collections.PARTICIPANTS;
            await firestoreService.delete(collectionName, id);

            fetchData();
            notify(`${type.charAt(0).toUpperCase() + type.slice(1)} registration deleted successfully`);
        } catch (error) {
            console.error(`Error deleting ${type}:`, error);
            notify(`Failed to delete ${type}: ` + error.message);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <Skeleton label="Loading registrations" />
            </div>
        );
    }

    const displayItems = getCurrentItems();
    const totalItems = activeTab === 'volunteers' ? filteredVolunteers.length : filteredParticipants.length;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="text-2xl font-bold text-ink">Registrations Management</h2>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex flex-wrap items-center gap-2 text-sm">
                        Outreach year
                        <select
                            className="rounded-lg border border-line bg-surface px-3 py-2"
                            value={selectedYear}
                            onChange={event => setSelectedYear(event.target.value)}
                        >
                            {availableYears.map(year => <option key={year} value={year}>{year}</option>)}
                            <option value="all">All years</option>
                            <option value="unknown">Unknown year</option>
                        </select>
                    </label>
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

                    <input
                        type="text"
                        aria-label="Search registrations"
                        placeholder="Search registrations..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="px-4 py-2 border border-line rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                    {activeTab === 'participants' && (
                        <>
                            <select
                                aria-label="Filter participants by sex"
                                value={selectedSex}
                                onChange={event => setSelectedSex(event.target.value)}
                                className="border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                            >
                                <option value="all">All sexes</option>
                                {participantSexOptions.map(sex => (
                                    <option key={sex} value={sex.toLowerCase()}>{sex}</option>
                                ))}
                            </select>
                            <select
                                aria-label="Filter participants by religion"
                                value={selectedReligion}
                                onChange={event => setSelectedReligion(event.target.value)}
                                className="border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                            >
                                <option value="all">All religions</option>
                                {participantReligionOptions.map(religion => (
                                    <option key={religion} value={religion}>{religion}</option>
                                ))}
                            </select>
                            <select
                                aria-label="Filter participants by age"
                                value={selectedAgeGroup}
                                onChange={event => setSelectedAgeGroup(event.target.value)}
                                className="border border-line rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500"
                            >
                                <option value="all">All ages</option>
                                <option value="age11">11</option>
                                <option value="age12to19">12–19</option>
                                <option value="age20to35">20–35</option>
                                <option value="age36plus">36 and above</option>
                                <option value="age17below">17 and below</option>
                                <option value="age18plus">18 and above</option>
                            </select>
                        </>
                    )}
                    {activeTab === 'volunteers' && (
                        <button
                            onClick={() => exportToCSV(filteredVolunteers, 'volunteers', volunteerHistory)}
                            className="bg-[#123d32] text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700"
                        >
                            Export CSV
                        </button>
                    )}
                    {activeTab === 'participants' && (
                        <button
                            onClick={() => exportToCSV(filteredParticipants, 'participants', participantHistory)}
                            className="bg-[#123d32] text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700"
                        >
                            Export CSV
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-line">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => {
                            setActiveTab('volunteers');
                            setCurrentPage(1);
                        }}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'volunteers'
                                ? 'border-red-500 text-cranberry'
                                : 'border-transparent text-muted hover:text-ink'
                        }`}
                    >
                        Volunteers ({filteredVolunteers.length})
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('participants');
                            setCurrentPage(1);
                        }}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'participants'
                                ? 'border-red-500 text-cranberry'
                                : 'border-transparent text-muted hover:text-ink'
                        }`}
                    >
                        Participants ({filteredParticipants.length})
                    </button>
                </nav>
            </div>

            {/* Search Results Info */}
            {searchTerm && (
                <div className="bg-canvas border border-line rounded-lg p-4">
                    <p className="text-muted text-sm">
                        Showing {displayItems.length} of {totalItems} results for "{searchTerm}"
                    </p>
                </div>
            )}

            {/* Volunteers Table */}
            {activeTab === 'volunteers' && (
                <div className="panel overflow-hidden">
                    <div className="ledger-scroll">
                        <table role="table" className="ledger min-w-full divide-y divide-line">
                            <thead className="bg-canvas">
                            <tr role="row">
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Name
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Contact
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Church/Organization
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Role
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Comments
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Registered
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                            </thead>
                            <tbody className="bg-surface divide-y divide-line">
                            {displayItems.map((volunteer) => (
                                <tr role="row" key={volunteer.id} className="hover:bg-canvas">
                                    <td role="cell" data-label="Name" className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-ink">{volunteer.full_name}</div>
                                        {!!volunteerHistory.get(volunteer.id)?.length && (
                                            <div className="text-xs text-muted">
                                                Previously registered: {volunteerHistory.get(volunteer.id).join(', ')}
                                            </div>
                                        )}
                                    </td>
                                    <td role="cell" data-label="Contact" className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-ink">{volunteer.email}</div>
                                        <div className="text-sm text-muted">{volunteer.phone}</div>
                                    </td>
                                    <td role="cell" data-label="Church/Organization" className="px-6 py-4 whitespace-nowrap text-sm text-ink">
                                        {volunteer.church}
                                    </td>
                                    <td role="cell" data-label="Role" className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-canvas text-ink capitalize">
                        {volunteer.role}
                      </span>
                                    </td>
                                    <td role="cell" data-label="Comments" className="px-6 py-4">
                                        <div className="text-sm text-muted max-w-xs">
                                            {volunteer.additional_comments || '-'}
                                        </div>
                                    </td>
                                    <td role="cell" data-label="Registered" className="px-6 py-4 whitespace-nowrap text-sm text-muted">
                                        {getRegistrationDate(volunteer)?.toLocaleDateString() || 'Date unavailable'}
                                        <div className="text-xs text-muted">
                                            {getRegistrationYear(volunteer) ?? "Unknown year"}
                                        </div>
                                    </td>
                                    <td role="cell" data-label="Actions" className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button
                                            onClick={() => deleteRegistration('volunteer', volunteer.id)}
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

                    {/* Pagination */}
                    <PaginationControls />

                    {filteredVolunteers.length === 0 && (
                        <div className="text-center py-12">
                            <div className="text-muted">
                                {searchTerm ? 'No volunteer registrations match your search.' : 'No volunteer registrations found.'}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Participants Table */}
            {activeTab === 'participants' && (
                <div className="panel overflow-hidden">
                    <div className="ledger-scroll">
                        <table role="table" className="ledger min-w-full divide-y divide-line">
                            <thead className="bg-canvas">
                            <tr role="row">
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Name
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Contact
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Demographics
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Address
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Special Needs
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Registered
                                </th>
                                <th role="columnheader" scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                            </thead>
                            <tbody className="bg-surface divide-y divide-line">
                            {displayItems.map((participant) => (
                                <tr role="row" key={participant.id} className="hover:bg-canvas">
                                    <td role="cell" data-label="Name" className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-ink">{participant.full_name}</div>
                                        {!!participantHistory.get(participant.id)?.length && (
                                            <div className="text-xs text-muted">
                                                Previously registered: {participantHistory.get(participant.id).join(', ')}
                                            </div>
                                        )}
                                    </td>
                                    <td role="cell" data-label="Contact" className="px-6 py-4 whitespace-nowrap text-sm text-ink">
                                        {participant.phone}
                                    </td>
                                    <td role="cell" data-label="Demographics" className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-ink capitalize">{participant.sex}</div>
                                        <div className="text-sm text-muted">Age: {participant.age}</div>
                                        <div className="text-sm text-muted">{participant.religion}</div>
                                    </td>
                                    <td role="cell" data-label="Address" className="px-6 py-4">
                                        <div className="text-sm text-ink max-w-xs">
                                            {participant.address}
                                        </div>
                                    </td>
                                    <td role="cell" data-label="Special Needs" className="px-6 py-4">
                                        <div className="text-sm text-muted max-w-xs">
                                            {participant.special_needs || '-'}
                                        </div>
                                    </td>
                                    <td role="cell" data-label="Registered" className="px-6 py-4 whitespace-nowrap text-sm text-muted">
                                        {getRegistrationDate(participant)?.toLocaleDateString() || 'Date unavailable'}
                                        <div className="text-xs text-muted">
                                            {getRegistrationYear(participant) ?? "Unknown year"}
                                        </div>
                                    </td>
                                    <td role="cell" data-label="Actions" className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button
                                            onClick={() => deleteRegistration('participant', participant.id)}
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

                    {/* Pagination */}
                    <PaginationControls />

                    {filteredParticipants.length === 0 && (
                        <div className="text-center py-12">
                            <div className="text-muted">
                                {searchTerm || hasParticipantFilters
                                    ? 'No participant registrations match your search and filters.'
                                    : 'No participant registrations found.'}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default RegistrationsManager;