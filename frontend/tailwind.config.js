/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#f8fafc',   // Slate Light
        surface: '#FFFFFF',      // Pure white for cards/panels
        primary: '#0a2540',      // Ocean Blue
        secondary: '#0f172a',    // Dark Depth Blue
        accent: '#06b6d4',       // Cyan
        success: '#10b981',      // Emerald Green
        danger: '#EF4444',
        warning: '#F59E0B',
        text: '#0A0A0A',         // Deep black for all text
        muted: '#475569',        // Slate-600 for secondary text
        border: '#e2e8f0',       // Slate-200 border
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
