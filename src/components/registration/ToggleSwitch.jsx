import React from 'react';

const ToggleSwitch = ({ activeForm, onFormChange }) => {
    return (
        <div className="bg-gray-200 rounded-full p-1 flex">
            <button
                onClick={() => onFormChange('volunteer')}
                className={`px-6 py-3 rounded-full text-sm font-medium transition-colors ${
                    activeForm === 'volunteer'
                        ? 'bg-[#9f2345] text-white shadow'
                        : 'text-muted hover:text-ink'
                }`}
            >
                Volunteer Registration
            </button>
            <button
                onClick={() => onFormChange('participant')}
                className={`px-6 py-3 rounded-full text-sm font-medium transition-colors ${
                    activeForm === 'participant'
                        ? 'bg-[#9f2345] text-white shadow'
                        : 'text-muted hover:text-ink'
                }`}
            >
                Participant Registration
            </button>
        </div>
    );
};

export default ToggleSwitch;