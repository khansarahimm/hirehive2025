const { fontFamily } = require("tailwindcss/defaultTheme");

module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          main: "#2563eb",
          light: "#eff6ff",
          hover: "#1d4ed8",
        },
        secondary: {
          main: "#64748b",
          light: "#f8fafc",
          hover: "#475569",
        },
        accent: {
          main: "#3b82f6",
          light: "#eff6ff",
          hover: "#2563eb",
        },
        success: "#22c55e",
        warning: "#f59e0b",
        error: "#ef4444",
        background: "#ffffff",
        foreground: "#1a1a1a",
      },
      fontFamily: {
        sans: ["Segoe UI", "Helvetica", "Arial", ...fontFamily.sans],
      },
      fontSize: {
        'base': '18px',
        'lg': '20px',
        'xl': '24px',
        '2xl': '30px',
        '3xl': '36px',
      },
      maxWidth: {
        'full': '100%',
      },
      spacing: {
        '1': '8px',
        '2': '16px',
        '3': '24px',
        '4': '32px',
        '5': '40px',
        '6': '48px',
      },
    },
  },
  plugins: [],
};
