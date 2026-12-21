import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/lib/AuthContext";
import { ModalProvider } from "@/lib/ModalContext";
import { AppShell } from "@/components/shell/AppShell";
import { QueryProvider } from "@/components/QueryProvider";

export const metadata: Metadata = {
  title: "Micraft AI · Lead intelligence",
  description: "Discover companies, qualify opportunities and manage your pipeline with Micraft AI.",
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="en" className="dark" suppressHydrationWarning>
    <body className="antialiased">
      <QueryProvider><ThemeProvider><AuthProvider><ModalProvider>
        <AppShell>{children}</AppShell>
      </ModalProvider></AuthProvider></ThemeProvider></QueryProvider>
    </body>
  </html>
}
