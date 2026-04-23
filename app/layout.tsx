import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Navbar } from "@/components/shared/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "BrewBoard | Coffee Shop Ordering System",
  description:
    "Real-time coffee shop ordering system with customer menu, admin dashboard, and kitchen display.",
};

const displayFont = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${displayFont.variable} ${bodyFont.variable}`}>
        <div className="page-shell">
          <Navbar />

          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
