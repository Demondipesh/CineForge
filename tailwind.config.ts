import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#09090d",
        panel: "#121219",
        accent: "#8b5cf6",
        ember: "#fb4b55",
      },
      boxShadow: {
        glow: "0 0 42px rgba(139, 92, 246, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
