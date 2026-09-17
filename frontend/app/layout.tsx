import type { Metadata } from "next";
import "@/app/globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/lib/AuthContext";
import { ModalProvider } from "@/lib/ModalContext";
import { AppShell } from "@/components/shell/AppShell";
import { QueryProvider } from "@/components/QueryProvider";

export const metadata: Metadata = {
  title: "Micraft AI — Lead Intelligence OS",
  description: "AI-powered B2B Lead Intelligence, MES/DMS/Courier opportunity scanner and automated sales pipeline.",
};

// Docker live-reload verified

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        <QueryProvider>
          <ThemeProvider>
            <AuthProvider>
              <ModalProvider>
                <AppShell>{children}</AppShell>
              </ModalProvider>
            </AuthProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
