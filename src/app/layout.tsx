import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Earth Invest — 65 % Investice & 35 % Trading",
  description: "Osobní aplikace pro správu ETF, akcií a řízený swing trading.",
};

export const viewport: Viewport = {
  themeColor: "#EEF1EA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs">
      <body className="min-h-screen bg-[#EEF1EA] text-[#1F3028] antialiased">
        {children}
      </body>
    </html>
  );
}
