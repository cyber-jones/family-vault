/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        warm: {
          50: "#fff5f2",
          100: "#ffe8e0",
          200: "#ffcdbc",
          300: "#ffab8f",
          400: "#ff8862",
          500: "#f96a3d",
          600: "#e94e24",
          700: "#c23a17",
          800: "#9b3016",
          900: "#7d2b16",
        },
        cove: {
          50: "#f0fbfa",
          100: "#d7f4f1",
          200: "#aee9e3",
          300: "#78d6cd",
          400: "#45bab0",
          500: "#2a9d93",
          600: "#217e77",
          700: "#1e6660",
          800: "#1c524e",
          900: "#1a4441",
        },
        cream: "#fffaf5",
        ink: "#231f20",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        warm: "0 8px 30px -8px rgba(233, 78, 36, 0.35)",
        soft: "0 2px 10px rgba(0,0,0,0.04)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0, transform: "translateY(4px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        pop: { "0%": { transform: "scale(0.9)", opacity: 0 }, "100%": { transform: "scale(1)", opacity: 1 } },
      },
      animation: {
        fadeIn: "fadeIn 0.2s ease-out",
        pop: "pop 0.15s ease-out",
      },
    },
  },
  plugins: [],
};
