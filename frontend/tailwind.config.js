/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      colors: {
        surface: {
          canvas: "#F6F6F3",
          subtle: "#EFEFED",
          card: "#FFFFFF",
        },
        brand: {
          900: "#0F2622",
          800: "#14332E",
          700: "#0F4C45",
          600: "#14635A",
          100: "#E3F1EE",
          50: "#F0F7F5",
        },
      },
      boxShadow: {
        panel: "0 24px 64px -24px rgba(15, 38, 34, 0.14), 0 4px 16px -6px rgba(15, 38, 34, 0.05)",
        soft: "0 1px 2px rgba(24, 24, 27, 0.04), 0 8px 24px -12px rgba(24, 24, 27, 0.06)",
      },
    },
  },
  plugins: [],
};
