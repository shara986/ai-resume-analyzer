/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    light: '#3b82f6',
                    DEFAULT: '#1d4ed8',
                    dark: '#1e3a8a',
                },
                slate: {
                    50: '#f8fafc',
                    100: '#f1f5f9',
                    800: '#1e293b',
                    900: '#0f172a',
                },
                success: '#16a34a',
                warning: '#d97706',
                danger: '#dc2626',
            },
            backgroundImage: {
                'corporate-bg': 'linear-gradient(to bottom right, #f8fafc, #f1f5f9)',
            },
            backdropBlur: {
                xs: '2px',
            },
            boxShadow: {
                'dashboard': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                'card-hover': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }
        },
    },
    plugins: [],
}
