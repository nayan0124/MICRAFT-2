import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        "background-secondary": "var(--background-secondary)",
        foreground: "var(--foreground)",
        "foreground-secondary": "var(--foreground-secondary)",
        "foreground-muted": "var(--foreground-muted)",
        "muted-foreground": "var(--foreground-muted)",
        "card-bg": "var(--card)",
        "card-border": "var(--card-border)",
        "border-subtle": "var(--border-subtle)",
        "border-strong": "var(--border-strong)",
        "surface-elevated": "var(--surface-elevated)",
        glass: {
          base: "rgba(255, 255, 255, 0.03)",
          border: "rgba(255, 255, 255, 0.08)",
          hover: "rgba(255, 255, 255, 0.06)",
        },
        cyan: {
          glow: "#00E5FF",
          accent: "#22D3EE",
          dark: "#06B6D4",
        },
        violet: {
          mes: "#8B5CF6",
        },
        amber: {
          dms: "#F59E0B",
        },
        emerald: {
          courier: "#22C55E",
        },
        rose: {
          alert: "#F43F5E",
        },
      },
      borderRadius: {
        chip: "12px",
        card: "20px",
        hero: "28px",
      },
      boxShadow: {
        "cyan-glow": "0 0 24px rgba(34, 211, 238, 0.35)",
        "violet-glow": "0 0 24px rgba(139, 92, 246, 0.35)",
        "amber-glow": "0 0 24px rgba(245, 158, 11, 0.35)",
        "emerald-glow": "0 0 24px rgba(34, 197, 94, 0.35)",
        "rose-glow": "0 0 24px rgba(244, 63, 94, 0.35)",
        "glass-elevated": "0 20px 40px -15px rgba(0, 0, 0, 0.5)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 20s linear infinite",
        "flow-beam": "flowBeam 2s linear infinite",
      },
      keyframes: {
        flowBeam: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
