import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    // The page layout has a single breakpoint: ≤860px is mobile, md: is desktop.
    // Use max-md: for mobile-only overrides. sm: is for the header call to action
    // (the short label under 640px).
    screens: { sm: "640px", md: "861px" },
    // The motion system's values only (lib/motion.ts). `transition-*` alone gives
    // the short duration and the one easing; duration-300, ease-out etc. do not exist.
    transitionDuration: { DEFAULT: "var(--dur-short)", medium: "var(--dur-medium)", long: "var(--dur-long)" },
    transitionTimingFunction: { DEFAULT: "var(--ease)" },
    extend: {
      colors: {
        ground: "#F4F2EB",
        "ground-2": "#E7E4DB",
        ink: "#1D1C1A",
        body: "#4A4740",
        muted: "#6B665C",
        // muted, darkened just enough to pass 4.5:1 on ground-2.
        "muted-2": "#68635A",
        line: "rgba(29,28,26,.14)",
        accent: "#2B3A55",
        "on-dark": "#CFC9BC",
        gold: "#C9A86A",
        panel: "#141311",
        error: "#E9B4A2",
        // Placeholder markers only (CLAUDE.md brand terracotta).
        terracotta: "#B5593A",
      },
      fontFamily: {
        serif: ["var(--serif)"],
        sans: ["var(--sans)"],
        mono: ["var(--mono)"],
        // serif = Cormorant Garamond, sans and mono = Outfit (app/globals.css).
        cormorant: ["var(--cormorant)"],
        outfit: ["var(--outfit)"],
      },
      spacing: {
        // The page's space (app/globals.css, "space"). `pad` also caps the content at
        // 1760px: its percentage is of the box it pads, which must be full width.
        pad: "var(--side)",
        gutter: "var(--gutter)",
        section: "var(--section)",
        block: "var(--block)",
        inner: "var(--inner)",
        tight: "var(--tight)",
      },
    },
  },
  plugins: [],
};
export default config;
