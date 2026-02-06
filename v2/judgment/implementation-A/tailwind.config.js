/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: {
          bg: "var(--color-bg)",
          card: "var(--color-card)",
          accent: "var(--color-accent)",
          success: "var(--color-success)",
          warning: "var(--color-warning)",
          danger: "var(--color-danger)",
          text: "var(--color-text-primary)",
          muted: "var(--color-text-secondary)",
        },
      },
      borderRadius: {
        md: "8px",
      },
      boxShadow: {
        card: "0 8px 24px rgba(15, 23, 42, 0.22)",
      },
      transitionDuration: {
        DEFAULT: "200ms",
      },
    },
  },
  plugins: [],
}
