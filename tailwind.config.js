/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./src/**/*.{js,jsx,ts,tsx}'],
    theme: {
        extend: {
            colors: {
                canvas: 'var(--canvas)',
                surface: 'var(--surface)',
                ink: 'var(--ink)',
                muted: 'var(--muted)',
                line: 'var(--line)',
                evergreen: 'var(--evergreen)',
                cranberry: 'var(--cranberry)',
                gold: 'var(--gold)',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                display: ['Fraunces', 'Georgia', 'serif'],
            },
            borderRadius: { panel: '1.25rem' },
            boxShadow: { panel: 'var(--panel-shadow)' },
            keyframes: { shimmer: { to: { transform: 'translateX(110%)' } } },
            animation: { shimmer: 'shimmer 1.6s ease-in-out infinite' },
        },
    },
    plugins: [],
};
