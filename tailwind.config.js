/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff8ff",
          100: "#dcedff",
          500: "#1487e3",
          600: "#0875c9",
          700: "#075fa4"
        }
      },
      boxShadow: {
        card: "0 12px 30px rgba(15, 37, 63, 0.07)"
      }
    }
  },
  plugins: []
};
