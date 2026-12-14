/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Newsreader"', "Georgia", "serif"],
        sans: ['"Libre Franklin"', "Helvetica Neue", "Arial", "sans-serif"],
        mono: ['"Courier Prime"', "Courier New", "monospace"],
      },
      colors: {
        stone: "#E9EDF2",   // pale cool gray-blue background
        mist: "#DCE3EC",    // hover tint
        ink: "#111418",     // primary text
        graphite: "#4E5866",// muted text (cool gray)
        rule: "#C8D0DB",    // hairlines
        accent: "#1F4E9C",  // deep blue
      },
    },
  },
  plugins: [],
};
