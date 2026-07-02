/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#030712", // Gray 950
        card: "#0b0f19", // Custom dark slate card
        border: "#1f2937", // Gray 800
        primary: {
          DEFAULT: "#3b82f6", // Blue 500
          hover: "#2563eb", // Blue 600
        },
        accent: {
          cyan: "#06b6d4", // Cyan 500
          blue: "#3b82f6", // Blue 500
        },
        text: {
          primary: "#f3f4f6", // Gray 100
          secondary: "#9ca3af", // Gray 400
          muted: "#6b7280", // Gray 500
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'premium': '0 4px 20px 0 rgba(37, 99, 235, 0.1)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      }
    },
  },
  plugins: [],
}
