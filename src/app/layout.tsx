import type { Metadata } from "next";
import { JetBrains_Mono as FontSans } from "next/font/google";
import { cn } from "@/lib/utils";
import "./globals.css";
import MainSidebar from "@/components/main-sidebar";
import Navbar from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Yet Another Design System",
  description: "Try Button, Card and Switch together, then install individual React components with scoped light and dark styles.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // next-themes sets class and color-scheme before hydration to avoid a theme flash.
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "relative min-h-screen bg-background font-sans antialiased",
          fontSans.variable,
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <a href="#main-content" className="sr-only z-50 bg-background p-3 focus:not-sr-only focus:absolute focus:left-4 focus:top-4">Skip to content</a>
          <Navbar />
          <div className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-7xl flex-1 flex-col md:flex-row">
            <MainSidebar />
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
