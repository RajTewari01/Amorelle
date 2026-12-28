import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: '22,000 Times "I Love You" — 120 Languages 3D Flower Garden & Bouquet',
  description:
    'Interactive 3D flower garden and multi-species bouquet blooming "I love you" across 120 languages.'
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
