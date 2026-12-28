import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { settingsScriptFont } from "@/lib/settingsFont";
import "./globals.css";

export const metadata: Metadata = {
  title: '22,000 Times "I Love You" — 120 Languages 3D Flower Garden & Bouquet',
  description:
    'Interactive 3D flower garden and multi-species bouquet blooming "I love you" across 120 languages.'
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" className={settingsScriptFont.variable}>
      <body>{children}</body>
    </html>
  );
}
