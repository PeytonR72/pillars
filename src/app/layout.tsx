import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pillars",
  description: "Personal daily self-rating across five life pillars.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${geistSans.variable} h-full antialiased`}
    >
      <body className="min-h-dvh">
        <div className="app-bg" aria-hidden />
        <div className="relative z-10 min-h-dvh">{children}</div>
      </body>
    </html>
  );
}
