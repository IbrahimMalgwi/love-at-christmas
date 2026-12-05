import React, { useEffect, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import { Button, Reveal } from '../ui';
import { firestoreService, collections } from '../../services/firestore';
import { getOutreachYear, readRegistrationReceipt, registrationIdentity, saveRegistrationReceipt } from '../../utils/registration';
import FormInput from '../forms/FormInput';

const createEmptyFormData = () => ({
    full_name: '',
    phone: '',
    address: '',
    sex: '',
    age: '',
    religion: '',
    special_needs: ''
});

const ParticipantForm = () => {
    const [formData, setFormData] = useState(createEmptyFormData);
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [registrationNotice, setRegistrationNotice] = useState('');

    const identity = registrationIdentity(formData);
    const year = getOutreachYear();
    const [receipt, setReceipt] = useState(null);
    const [rememberRegistration, setRememberRegistration] = useState(false);
    const previousYears = receipt?.identity === identity ? receipt.years : [];

    useEffect(() => {
        if (!identity) return;
        let current = true;
        readRegistrationReceipt(identity).then(years => {
            if (current) setReceipt({ identity, years });
        });
        return () => { current = false; };
    }, [identity]);

    const sexOptions = [
        { value: 'male', label: 'Male' },
        { value: 'female', label: 'Female' }
    ];
    const religionOptions = [
        { value: 'Christianity', label: 'Christianity' },
        { value: 'Islam', label: 'Islam' },
        { value: 'Traditional', label: 'Traditional' },
        { value: 'Other', label: 'Other' }
    ];

    const validateForm = () => {
        const newErrors = {};

        if (!formData.full_name.trim()) {
            newErrors.full_name = 'Full name is required';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone number is required';
        } else if (!/^\+234\d{10}$|^0\d{10}$/.test(formData.phone.replace(/\s/g, ''))) {
            newErrors.phone = 'Please enter a valid Nigerian phone number';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Address is required';
        }

        if (!formData.sex) {
            newErrors.sex = 'Please select your sex';
        }

        if (!formData.age) {
            newErrors.age = 'Age is required';
        } else if (formData.age < 0 || formData.age > 120) {
            newErrors.age = 'Please enter a valid age';
        }

        if (!formData.religion.trim()) {
            newErrors.religion = 'Religion is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const resetForm = () => {
        setFormData(createEmptyFormData());
        setErrors({});
        setRememberRegistration(false);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);

        try {
            let registrationCheckUnavailable = false;
            let alreadyRegistered = false;
            try {
                alreadyRegistered = await firestoreService.hasParticipantIdentityForYear(identity, formData.phone, year);
            } catch (error) {
                console.error('Error checking existing participant registration:', error);
                registrationCheckUnavailable = true;
            }

            if (alreadyRegistered) {
                setErrors({ submit: `A participant with this name and phone number is already registered for ${year}.` });
                return;
            }

            await firestoreService.add(collections.PARTICIPANTS, {
                ...formData,
                age: parseInt(formData.age),
                registration_year: year
            });

            void saveRegistrationReceipt(identity, year, rememberRegistration);
            resetForm();
            setRegistrationNotice(registrationCheckUnavailable
                ? `Your registration was received, but we could not verify existing registrations for ${year}.`
                : '');
            setIsSubmitted(true);
        } catch (error) {
            console.error('Error submitting form:', error);
            setErrors({
                submit: error?.code === 'permission-denied'
                    ? 'Registration could not be saved because the database denied access. Please contact the event organizers.'
                    : error?.code === 'unavailable'
                        ? 'Could not connect to the registration service. Check your internet connection and try again.'
                        : 'Failed to submit form. Please try again.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <Reveal role="status" className="py-8 text-center">
                <CircleCheck aria-hidden="true" className="mx-auto mb-4 text-cranberry" size={52} />
                <h2 className="text-2xl font-bold text-ink mb-2">Registration Successful!</h2>
                <p className="text-muted mb-4">
                    Thank you for registering as a participant in Love at Christmas.
                </p>
                <p className="text-sm text-muted">
                    We'll contact you with details about the event and how to receive your Christmas package.
                </p>
                {registrationNotice && (
                    <p role="status" className="mt-4 rounded-xl border border-line bg-canvas p-4 text-sm text-muted">
                        {registrationNotice}
                    </p>
                )}
                <Button className="mt-6" onClick={() => {
                    resetForm();
                    setRegistrationNotice('');
                    setIsSubmitted(false);
                }}>
                    Register another participant
                </Button>
            </Reveal>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-2xl font-bold">1. Your details for {year}</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                    label="Full Name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    error={errors.full_name}
                    placeholder="Enter your full name"
                    required
                />

                <FormInput
                    label="Phone Number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    error={errors.phone}
                    placeholder="e.g., 08012345678 or +2348012345678"
                    required
                />
            </div>

            <FormInput
                label="Full Address"
                type="textarea"
                name="address"
                value={formData.address}
                onChange={handleChange}
                error={errors.address}
                placeholder="Enter your complete residential address"
                required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                    label="Sex"
                    type="radio-group"
                    name="sex"
                    value={formData.sex}
                    onChange={handleChange}
                    error={errors.sex}
                    options={sexOptions}
                    required
                />

                <FormInput
                    label="Age"
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    error={errors.age}
                    placeholder="Enter your age"
                    min="0"
                    max="120"
                    required
                />
            </div>

            <FormInput
                label="Religion"
                type="select"
                name="religion"
                value={formData.religion}
                onChange={handleChange}
                error={errors.religion}
                options={religionOptions}
                required
            />

            <FormInput
                label="Special Needs (Optional)"
                type="textarea"
                name="special_needs"
                value={formData.special_needs}
                onChange={handleChange}
                error={errors.special_needs}
                placeholder="Any special requirements, medical conditions, or specific needs we should know about..."
            />

            {previousYears.length > 0 && (
                <p role="status" className="rounded-xl border border-line bg-canvas p-4 text-sm">
                    This device remembers a registration for these details for {previousYears.join(', ')}. Registrations for {year} are checked before submission.
                </p>
            )}

            <h3 className="text-xl font-semibold">2. Submit registration</h3>
            {errors.submit && (
                <div role="alert" className="text-cranberry text-sm">{errors.submit}</div>
            )}

            <label className="flex items-start gap-2 text-sm text-muted">
                <input
                    type="checkbox"
                    checked={rememberRegistration}
                    onChange={event => setRememberRegistration(event.target.checked)}
                    className="mt-1"
                />
                Remember my registration year on this device.
            </label>

            <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#9f2345] text-white py-3 px-4 rounded-lg font-semibold hover:bg-[#811939] focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                {isSubmitting ? 'Submitting...' : 'Register as Participant'}
            </Button>

            <div className="bg-surface border border-line rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                    <strong>Note:</strong> All information provided is kept confidential and used solely
                    for the purpose of the Love at Christmas program. We respect your privacy and
                    are committed to protecting your personal information.
                </p>
            </div>
        </form>
    );
};

export default ParticipantForm;