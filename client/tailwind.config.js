/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#eef2ff',
                    100: '#e0e7ff',
                    500: '#2b59ff', // Primary Electric Blue
                    600: '#2344c2',
                    900: '#1e1e24',
                },
                accent: {
                    mint: '#4ade80', // Mint green button
                    mintHover: '#3bbf6e',
                    dark: '#1a1a1e', // Dark charcoal card bg
                    darker: '#131317', // Main bg
                    yellow: '#facc15' // Lock icon hue
                }
            }
        },
    },
    plugins: [],
}
