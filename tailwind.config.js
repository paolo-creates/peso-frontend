/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        gov: {
          blue:  { DEFAULT: "#0038A8", dark: "#002680", light: "#1a52c4" },
          navy:  { DEFAULT: "#0B1F3A", light: "#112d54" },
          red:   { DEFAULT: "#CE1126", light: "#EF4444" },
          gold:  { DEFAULT: "#F4B400", light: "#fcc836" },
        },
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        sans:    ["'DM Sans'", "system-ui", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      animation: {
        "fade-in":   "fadeIn 0.5s ease-in-out",
        "slide-up":  "slideUp 0.4s ease-out",
        "spin-slow": "spin 2s linear infinite",
      },
      keyframes: {
        fadeIn:  { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        slideUp: { "0%": { transform: "translateY(16px)", opacity: 0 }, "100%": { transform: "translateY(0)", opacity: 1 } },
      },
      backgroundImage: {
        "hero-gradient":   "linear-gradient(135deg, #0B1F3A 0%, #0038A8 55%, #CE1126 100%)",
        "card-gradient":   "linear-gradient(135deg, rgba(0,56,168,0.06) 0%, rgba(206,17,38,0.04) 100%)",
        "sidebar-gradient":"linear-gradient(180deg, #0B1F3A 0%, #0d2748 100%)",
      },
    },
  },
  plugins: [],
};
