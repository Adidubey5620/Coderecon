/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    light: "#a78bfa",
                    DEFAULT: "#7c3aed",
                    dark: "#5b21b6",
                },
                slate: {
                    950: "#020617",
                }
            },
        },
    },
    plugins: [],
}
