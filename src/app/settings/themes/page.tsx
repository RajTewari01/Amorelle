import type { Metadata } from "next";
import { ThemesSettingsView } from "@/components/settings/ThemesSettingsView";
import { settingsScriptFont } from "@/lib/settingsFont";
import { extractGiftToken, extractSpeciesParam } from "@/lib/settingsPageHelpers";

export const metadata: Metadata = {
  title: 'Flower Color Theme — 22,000 Times "I Love You"',
  description: "Select from 9 botanical color palettes or Auto per Flower."
};

interface ThemesPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SettingsThemesPage({ searchParams }: ThemesPageProps) {
  const giftToken = await extractGiftToken(searchParams);
  const species = await extractSpeciesParam(searchParams);
  return (
    <ThemesSettingsView
      giftToken={giftToken}
      species={species}
      scriptClassName={settingsScriptFont.className}
    />
  );
}
