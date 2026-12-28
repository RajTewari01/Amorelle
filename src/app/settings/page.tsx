import type { Metadata } from "next";
import { SettingsView } from "@/components/SettingsView";
import { settingsScriptFont } from "@/lib/settingsFont";
import { extractGiftToken, extractSpeciesParam } from "@/lib/settingsPageHelpers";

export const metadata: Metadata = {
  title: 'Settings — 22,000 Times "I Love You"',
  description: "Configure Flower Color Theme, Background Color, Languages, Auto-Spin, and Close-Up View."
};

interface SettingsPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const giftToken = await extractGiftToken(searchParams);
  const species = await extractSpeciesParam(searchParams);
  return (
    <SettingsView
      giftToken={giftToken}
      species={species}
      scriptClassName={settingsScriptFont.className}
    />
  );
}
