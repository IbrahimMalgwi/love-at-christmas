export function getOutreachYear(date = new Date()) {
    return Number(new Intl.DateTimeFormat('en', { timeZone: 'Africa/Lagos', year: 'numeric' }).format(date));
}

export function getRegistrationDate(record) {
    for (const value of [record.createdAt, record.created_at]) {
        if (value == null || value === '') continue;
        const date = value?.toDate?.() ?? new Date(value);
        if (Number.isFinite(date.getTime())) return date;
    }
    return null;
}

export function getRegistrationYear(record) {
    const year = Number(record.registration_year);
    if (Number.isInteger(year) && year >= 2000 && year <= 9999) return year;
    const date = getRegistrationDate(record);
    return date ? getOutreachYear(date) : null;
}

export function registrationIdentity({ full_name, phone }) {
    const name = String(full_name ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
    const number = String(phone ?? '').replace(/[\s()+-]/g, '').replace(/^0(?=\d{10}$)/, '234');
    return name && /^234\d{10}$/.test(number) ? `${name}|${number}` : null;
}

export function registrationPhoneLookupValues(phone) {
    const rawPhone = String(phone ?? '').trim();
    const digits = rawPhone.replace(/\D/g, '');
    const nationalNumber = digits.startsWith('234') ? digits.slice(3) : digits.replace(/^0/, '');
    if (nationalNumber.length !== 10) return rawPhone ? [rawPhone] : [];

    return [...new Set([
        rawPhone,
        `0${nationalNumber}`,
        `+234${nationalNumber}`,
        `234${nationalNumber}`
    ].filter(Boolean))];
}

async function receiptKey(identity) {
    if (!identity || !window.crypto?.subtle) return null;
    const hash = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity));
    return 'lac-registration:' + Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function readRegistrationReceipt(identity) {
    try {
        const key = await receiptKey(identity);
        if (!key) return [];
        const sessionYears = JSON.parse(sessionStorage.getItem(key) || '[]');
        const rememberedYears = JSON.parse(localStorage.getItem(key) || '[]');
        return [...new Set([...sessionYears, ...rememberedYears])].sort();
    } catch {
        return [];
    }
}

export async function saveRegistrationReceipt(identity, year, remember) {
    try {
        const key = await receiptKey(identity);
        if (!key) return;
        const storage = remember ? localStorage : sessionStorage;
        const years = JSON.parse(storage.getItem(key) || '[]');
        storage.setItem(key, JSON.stringify([...new Set([...years, year])]));
    } catch {
        // Private browsing or a blocked store must never affect registration.
    }
}
