/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        esmeralda: {
          DEFAULT: "#059669",
          bosque: "#047857",
        },
        oro: "#D97706",
      },
    },
  },
  plugins: [],
};
