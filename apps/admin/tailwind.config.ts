import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "var(--vanta-obsidian)",
        accent: "var(--vanta-accent)",
        "accent-strong": "var(--vanta-accent-strong)"
      },
      fontFamily: {
        mono: ["var(--font-mono)"],
        serif: ["var(--font-display)"],
        sans: ["var(--font-body)"]
      },
      borderRadius: {
        lg: "var(--vanta-radius-lg)",
        xl: "var(--vanta-radius-xl)"
      }
    }
  },
  plugins: []
};

export default config;
