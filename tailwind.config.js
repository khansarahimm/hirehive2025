const { fontFamily } = require("tailwindcss/defaultTheme");

module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          main: "#3366FF",
          light: "#E6ECFF",
          hover: "#254EDB",
        },
        secondary: {
          main: "#00B8A9",
          light: "#E6F7F6",
          hover: "#00A093",
        },
        accent: {
          main: "#7F5AF0",
          light: "#EEE8FE",
          hover: "#6A48D7",
        },
        success: "#4ADE80",
        warning: "#FBBF24",
        error: "#F87171",
      },
      fontFamily: {
        sans: ["Inter var", ...fontFamily.sans],
      },
      spacing: {
        1: "8px",
        2: "16px",
        3: "24px",
        4: "32px",
        5: "40px",
        6: "48px",
      },
    },
  },
  plugins: [],
};
