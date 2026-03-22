/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          deep:     "#020203",
          base:     "#050506",
          elevated: "#0a0a0c",
        },
        accent: {
          DEFAULT: "#5E6AD2",
          light:   "#818CF8",
        },
        brand: {
          orange: "#F97316",
          green:  "#22C55E",
          red:    "#EF4444",
          yellow: "#EAB308",
        },
        text: {
          primary:   "#EDEDEF",
          secondary: "#8A8F98",
          muted:     "#4B5563",
        },
      },
      fontFamily: {
        sans: ["Fira Sans", "system-ui", "sans-serif"],
        mono: ["Fira Code", "monospace"],
      },
      animation: {
        "fade-in":  "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
        "blob":     "blob 7s ease-in-out infinite",
      },
      keyframes: {
        fadeIn:  { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        blob: {
          "0%, 100%": { transform: "translate(0,0) scale(1)" },
          "33%":      { transform: "translate(30px,-20px) scale(1.05)" },
          "66%":      { transform: "translate(-20px,10px) scale(0.95)" },
        },
      },
    },
  },
  plugins: [],
};
