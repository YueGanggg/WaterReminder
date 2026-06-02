/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/renderer/index.html',
    './src/renderer/src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3B82F6',
          light: '#60A5FA',
          dark: '#2563EB'
        },
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        'bg-primary': '#FFFFFF',
        'bg-secondary': '#F3F4F6',
        'text-primary': '#1F2937',
        'text-secondary': '#6B7280'
      }
    }
  },
  plugins: []
}
