import type { Config } from "tailwindcss";

/**
 * Travel Rescue design tokens (mirrors @rebound/ui) so the Admin console is visually
 * cohesive with the apps. A white-label tenant overrides these at runtime in the
 * apps; here they are the console's own chrome.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#4F46E5", cta: "#5B52F0", pressed: "#4338CA", on: "#FFFFFF" },
        plum: "#5C1A46",
        lavender: "#ECEAFE",
        ink: "#16161A",
        subtle: "#6E7079",
        line: "#E7E8EE",
        canvas: "#F6F7FB",
        success: { DEFAULT: "#1E8A5F", bg: "#CDEFD8" },
        danger: { DEFAULT: "#9A2C2C", bg: "#FBE0E0" },
        amber: "#F4A52A",
      },
      fontFamily: {
        sans: ['"Hanken Grotesk"', "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      borderRadius: { card: "20px", tile: "16px", pill: "999px" },
      boxShadow: {
        card: "0 6px 16px rgba(22,22,26,0.06)",
        pop: "0 12px 32px rgba(22,22,26,0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
