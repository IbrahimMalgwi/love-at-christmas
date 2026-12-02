import React from 'react';
import ParticipantForm from '../components/registration/ParticipantForm';
import { Card, Container, SectionHeading } from '../components/ui';

const RegistrationPage = () => (
    <Container className="max-w-4xl py-12 sm:py-16">
        <SectionHeading as="h1" title="Register for Love at Christmas" description="Sign up to take part in the Christmas outreach." />
        <p className="mb-6 rounded-xl border border-line bg-surface p-4 text-sm text-muted">
            Volunteer registration is currently closed. Participant registration is open.
        </p>
        <Card className="p-5 sm:p-8"><ParticipantForm /></Card>
    </Container>
);

export default RegistrationPage;
