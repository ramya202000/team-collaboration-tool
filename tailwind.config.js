/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#00f0ff",
        secondary: "#6e56ff",
        card: "#151b2b",
        bgMain: "#0b0f19",
      }
    },
  },
  plugins: [],
}
