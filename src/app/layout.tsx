import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Udaipur Farmhouse Land Selection — Mewar Architectural Intelligence",
  description:
    "Decision-grade interactive land intelligence dashboard for Udaipur farmhouse acquisition: 18 verified villages, 7 red exclusion polygons, live scoring, Mewar Bigha & ₹1.50 Cr CAPEX/Airbnb simulators, 30,000 sq ft layout, summer water budget, and 2026 statutory explorer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-sandstone-50 text-charcoal antialiased selection:bg-aravalli-100 selection:text-aravalli-800">
        {children}
      </body>
    </html>
  );
}
