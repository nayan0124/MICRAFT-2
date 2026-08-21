import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account — Micraft AI Lead Intelligence OS",
  description: "Sign up for Micraft AI — the autonomous B2B lead intelligence platform for MES, DMS, and Courier software discovery.",
};

/**
 * Auth-scoped layout: bypasses the root AppShell (no sidebar / topbar).
 * The signup page is a full-viewport standalone experience.
 */
export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
