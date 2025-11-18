/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './*.{html,js}', // Change here: this pattern makes it look for any html or js file in the root folder
  ],
  theme: {
    extend: {
      // Custom colors section added here
      colors: {
        'primary': '#3b82f6',        // This is the primary blue color used
        'surface': '#f9fafb',        // Light background color
        'surface-darker': '#f3f4f6', // Slightly darker background color
        'text-main': '#1f2937',      // Main text color
        'text-muted': '#6b7280',     // Muted or secondary text color
      }
    },
  },
  plugins: [],
}