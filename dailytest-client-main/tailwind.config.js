/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                // Set 'Inter' as the default font
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
            },
            borderRadius: {
                'curve': '12px',
                'quad': '24px',
                'full': '9999px',
                'xl': '20px',
                '2xl': '28px',
                '3xl': '36px',
            },
            spacing: {
                'btn-xs': '0.25rem',
                'btn-sm': '0.5rem',
                'btn-md': '1rem',
                'btn-lg': '1.5rem',
                'btn-xl': '2rem',
                'btn-2xl': '2.5rem',
            },
            boxShadow: {
                'soft': '0 4px 6px rgba(0, 0, 0, 0.05)',
                'medium': '0 4px 6px rgba(0, 0, 0, 0.1)',
                'large': '0 10px 15px rgba(0, 0, 0, 0.1)',
                'xl': '0 20px 25px rgba(0, 0, 0, 0.15)',
            },
            animation: {
                'shake': 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both',
                'cardpop': 'cardpop 0.7s cubic-bezier(.4,0,.2,1)',
                'float1': 'float1 6s infinite alternate',
                'float2': 'float2 8s infinite alternate',
                'fadein': 'fadein 0.3s ease-in-out',
            },
            keyframes: {
                'shake': {
                    '10%, 90%': { transform: 'translateX(-1px)' },
                    '20%, 80%': { transform: 'translateX(2px)' },
                    '30%, 50%, 70%': { transform: 'translateX(-4px)' },
                    '40%, 60%': { transform: 'translateX(4px)' },
                },
                'cardpop': {
                    '0%': { transform: 'scale(0.95) translateY(30px)', opacity: '0.18' },
                    '100%': { transform: 'none', opacity: '1' },
                },
                'float1': {
                    '0%': { transform: 'translateY(0)' },
                    '100%': { transform: 'translateY(70px)' },
                },
                'float2': {
                    '0%': { transform: 'translateY(0)' },
                    '100%': { transform: 'translateY(-60px)' },
                },
                'fadein': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
            },
        },
    },
    plugins: [],
}