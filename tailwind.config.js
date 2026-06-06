/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#d9e6ff",
          200: "#bcd1ff",
          300: "#8eb1ff",
          400: "#5a87ff",
          500: "#3a63f5",
          600: "#2744db",
          700: "#1e35b0",
          800: "#1e3a8a",
          900: "#1a2f6b",
          950: "#0f1a3d",
        },
        accent: {
          500: "#f97316",
          600: "#ea580c",
        },
        success: {
          500: "#10b981",
          600: "#059669",
        },
        warning: {
          500: "#f59e0b",
        },
        danger: {
          500: "#ef4444",
          600: "#dc2626",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "serif"],
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(58, 99, 245, 0.5)",
        card: "0 10px 40px -15px rgba(0, 0, 0, 0.3)",
      },
      keyframes: {
        pulseSoft: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.5 },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        slideIn: {
          "0%": { transform: "translateY(20px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        pulseSoft: "pulseSoft 2s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        slideIn: "slideIn 0.5s ease-out",
        shimmer: "shimmer 3s linear infinite",
      },
    },
  },
  plugins: [],
};
