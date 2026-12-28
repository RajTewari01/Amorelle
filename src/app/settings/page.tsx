import type { Metadata } from "next";
import { Pacifico } from "next/font/google";
import { SettingsView } from "@/components/SettingsView";

const pacifico = Pacifico({
  weight: "400",
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: 'Settings — 22,000 Times "I Love You"',
  description: "Configure Auto-Spin, Close-Up macro view, backdrop mood, and expanded flower colors."
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

interface SettingsPageProps {
  readonly searchParams: SearchParams;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const params = await searchParams;
  const gRaw = Array.isArray(params.g) ? params.g[0] : params.g;
  return (
    <SettingsView
      giftToken={typeof gRaw === "string" && gRaw.length > 0 ? gRaw : null}
      scriptClassName={pacifico.className}
    />
  );
}
