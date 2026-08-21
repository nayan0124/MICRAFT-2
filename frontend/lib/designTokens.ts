/**
 * Steep Design System Tokens
 * Source: design/tokens.json & design/DESIGN.md
 */

export const STEEP_TOKENS = {
  colors: {
    inkBlack: "#17191c",     // Primary text, filled button background, nav logo
    paperWhite: "#ffffff",   // Canvas, button text, elevated cards
    mistGray: "#f2f2f3",     // Card surfaces, secondary backgrounds, input fills
    fogWhite: "#fafafb",     // Secondary page background for alternating bands
    slateGray: "#777b86",    // Link color, muted text
    ashGray: "#979799",      // Category labels & tags
    smokeGray: "#a3a6af",    // Placeholder text, disabled items
    blushPeach: "#fbe1d1",   // Accent highlight wash & editorial callout background
    siennaBrown: "#5d2a1a",  // Text & stroke on peach surfaces
  },
  fonts: {
    displaySerif: "'Source Serif 4', 'Signifier', Georgia, serif",
    bodySans: "'Inter', 'Sohne', system-ui, -apple-system, sans-serif",
  },
  radii: {
    button: "9999px",
    card: "24px",
    input: "16px",
    elevatedCard: "20px",
    smallCard: "16px",
    image: "12px",
  },
  shadows: {
    subtle: "oklab(0 0 0 / 0.05) 0px 0px 0px 1px, rgba(0, 0, 0, 0.08) 0px 4px 24px 0px",
    floatingArtifact: "0 0 0 1px rgba(4, 23, 43, 0.05), 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
    modalOverlay: "oklab(0 0 0 / 0.05) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 8px 40px 0px",
  },
} as const;
