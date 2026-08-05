/* ─── Micraft AI Lead Intelligence — Deep Ocean Blue & Light Sky Cyan Design Tokens ─── */

export const DESIGN_TOKENS = {
  brandName: "Micraft AI Lead Intelligence",

  /* ─── BRAND PALETTE ─── */
  colors: {
    primaryBrand: "#04344C", // Deep Ocean Blue
    secondaryBrand: "#B0EDF9", // Light Sky Cyan
    gradientMid: "#0A5B82",

    /* Surfaces */
    bgPageLight: "#F4FDFF",
    bgPageDark: "#021622",
    surfaceDark: "#062837",
    surfaceGlassLight: "rgba(244, 253, 255, 0.85)",
    surfaceGlassDark: "rgba(6, 40, 55, 0.70)",
    surfaceBorderLight: "rgba(4, 52, 76, 0.15)",
    surfaceBorderDark: "rgba(176, 237, 249, 0.20)",

    /* Text hierarchy */
    textPrimaryLight: "#04344C",
    textBodyLight: "#0D4E67",
    textTertiaryLight: "#2E7E99",

    textPrimaryDark: "#FFFFFF",
    textBodyDark: "#B0EDF9",
    textTertiaryDark: "#6ECFE3",

    /* Semantic */
    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#2E7E99",
  },

  radii: {
    control: "12px",
    card: "20px",
    modal: "28px",
    pill: "9999px",
  },

  /* ─── CHART DERIVED PALETTE ─── */
  charts: {
    p1: "#04344C",
    p2: "#0D4E67",
    p3: "#2E7E99",
    p4: "#6ECFE3",
    p5: "#B0EDF9",
  },

  /* ─── CATEGORY BADGE TOKENS ─── */
  products: {
    MES: {
      label: "MES (Manufacturing Execution)",
      bg: "rgba(4, 52, 76, 0.12)",
      text: "#04344C",
      border: "rgba(4, 52, 76, 0.30)",
      ring: "#04344C",
      badgeClass: "border font-semibold",
    },
    DMS: {
      label: "DMS (Document Management)",
      bg: "rgba(13, 78, 103, 0.15)",
      text: "#0D4E67",
      border: "rgba(13, 78, 103, 0.30)",
      ring: "#0D4E67",
      badgeClass: "border font-semibold",
    },
    COURIER: {
      label: "Courier Management",
      bg: "rgba(46, 126, 153, 0.15)",
      text: "#2E7E99",
      border: "rgba(46, 126, 153, 0.30)",
      ring: "#2E7E99",
      badgeClass: "border font-semibold",
    },
    MULTIPLE: {
      label: "Multiple Opportunities",
      bg: "rgba(110, 207, 227, 0.15)",
      text: "#04344C",
      border: "rgba(110, 207, 227, 0.30)",
      ring: "#6ECFE3",
      badgeClass: "border font-semibold",
    },
    NOT_RELEVANT: {
      label: "Not Relevant",
      bg: "rgba(148, 163, 184, 0.15)",
      text: "#64748B",
      border: "rgba(148, 163, 184, 0.30)",
      ring: "#94A3B8",
      badgeClass: "border font-medium",
    },
  },

  /* ─── PRIORITY BADGES ─── */
  priorities: {
    Hot: {
      label: "Hot Lead",
      badgeClass: "bg-[#04344C] text-[#B0EDF9] font-bold shadow-md shadow-[#04344C]/30 border border-[#B0EDF9]/40",
    },
    Warm: {
      label: "Warm Lead",
      badgeClass: "font-semibold",
      customStyle: { background: "rgba(46, 126, 153, 0.15)", color: "#2E7E99", borderColor: "rgba(46, 126, 153, 0.30)" },
    },
    Cold: {
      label: "Cold Lead",
      badgeClass: "font-semibold",
      customStyle: { background: "rgba(110, 207, 227, 0.15)", color: "#04344C", borderColor: "rgba(110, 207, 227, 0.30)" },
    },
    "Not Relevant": {
      label: "Not Relevant",
      badgeClass: "font-medium",
      customStyle: { background: "rgba(148, 163, 184, 0.15)", color: "#64748B", borderColor: "rgba(148, 163, 184, 0.30)" },
    },
  },

  /* ─── VERIFICATION BADGES ─── */
  verification: {
    Verified: {
      label: "Verified",
      badgeClass: "font-semibold",
      customStyle: { background: "rgba(176, 237, 249, 0.25)", color: "#04344C", borderColor: "rgba(4, 52, 76, 0.30)" },
    },
    Unverified: {
      label: "Unverified",
      badgeClass: "font-semibold",
      customStyle: { background: "rgba(46, 126, 153, 0.15)", color: "#2E7E99", borderColor: "rgba(46, 126, 153, 0.30)" },
    },
    "Needs Review": {
      label: "Needs Review",
      badgeClass: "font-semibold",
      customStyle: { background: "rgba(13, 78, 103, 0.15)", color: "#0D4E67", borderColor: "rgba(13, 78, 103, 0.30)" },
    },
  },
} as const;
