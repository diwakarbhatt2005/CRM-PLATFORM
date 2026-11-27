import type { Metadata, Viewport } from "next";
import { Geist, Inter, IBM_Plex_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TCG Sales CRM",
    template: "%s · TCG Sales CRM",
  },
  description:
    "Internal B2B sales workspace for TCG Digital — accounts, leads, pipeline, activities and next steps.",
  applicationName: "TCG Sales CRM",
};

export const viewport: Viewport = {
  themeColor: "#f5f4ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} ${inter.variable} ${plexMono.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
