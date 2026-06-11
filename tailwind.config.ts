import type { Config } from "tailwindcss";

// Brand tokens — brief section 10. The gold (#FFD700) is reserved strictly
// for "chance" moments (stars, prize highlights, win states); red is the
// primary brand colour. Keeping that split is what stops the UI reading as a
// generic red landing page.
const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        giga: {
          red: "#CC1414",
          "red-dark": "#A30F0F",
          ink: "#1A0A0A",
          gold: "#FFD700",
          cream: "#FFF8F2",
        },
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        chance: "0 0 0 2px #FFD700, 0 8px 24px -8px rgba(204,20,20,0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
