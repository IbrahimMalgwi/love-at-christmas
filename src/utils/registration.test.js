import { getOutreachYear, getRegistrationYear, registrationIdentity, registrationPhoneLookupValues } from './registration';

test('uses the Lagos calendar at the year boundary', () => {
    expect(getOutreachYear(new Date('2025-12-31T23:15:00Z'))).toBe(2026);
});

test('prefers the stored year and infers the year for legacy records', () => {
    expect(getRegistrationYear({ registration_year: 2025, created_at: '2026-01-02' })).toBe(2025);
    expect(getRegistrationYear({ createdAt: { toDate: () => new Date('2025-12-20') } })).toBe(2025);
    expect(getRegistrationYear({ createdAt: 'invalid', created_at: '2026-01-02' })).toBe(2026);
    expect(getRegistrationYear({})).toBeNull();
});

test('matches names and Nigerian phone numbers across formatting variants', () => {
    const first = registrationIdentity({ full_name: ' Ada   Okeke ', phone: '08012345678' });
    expect(first).toBe(registrationIdentity({ full_name: 'ADA OKEKE', phone: '+234 801 234 5678' }));
    expect(first).not.toBe(registrationIdentity({ full_name: 'Efe Okeke', phone: '08012345678' }));
    expect(registrationIdentity({ full_name: 'Ada Okeke', phone: '0801' })).toBeNull();
});

test('looks up common stored phone formats for duplicate registration checks', () => {
    expect(registrationPhoneLookupValues('+234 801 234 5678')).toEqual([
        '+234 801 234 5678',
        '08012345678',
        '+2348012345678',
        '2348012345678'
    ]);
});
