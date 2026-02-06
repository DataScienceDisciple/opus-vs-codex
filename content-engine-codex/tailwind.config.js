/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        dashboard: {
          bg: "#0f172a",
          card: "#1e293b",
          primary: "#0ea5e9",
          success: "#22c55e",
          warning: "#eab308",
          danger: "#ef4444",
          text: "#f8fafc",
          muted: "#94a3b8",
        },
      },
      borderRadius: {
        md: "8px",
      },
      boxShadow: {
        card: "0 8px 24px rgba(15, 23, 42, 0.35)",
      },
      transitionDuration: {
        200: "200ms",
      },
    },
  },
  plugins: [],
};
