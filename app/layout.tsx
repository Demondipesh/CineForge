import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CineForge — Stories worth staying in for",
  description: "Find your next favorite film, series, or story with CineForge.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
