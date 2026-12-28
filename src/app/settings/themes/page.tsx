import type { Metadata } from "next";
import { ThemesSettingsView } from "@/components/settings/ThemesSettingsView";
import { settingsScriptFont } from "@/lib/settingsFont";
import { extractGiftToken } from "@/lib/settingsPageHelpers";

export const metadata: Metadata = {
  title: 'Color Themes — 22,000 Times "I Love You"',
  description: "Choose from 9 curated botanical color themes or Auto per Flower."
};

interface ThemesPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SettingsThemesPage({ searchParams }: ThemesPageProps) {
  const giftToken = await extractGiftToken(searchParams);
  return (
    <ThemesSettingsView
      giftToken={giftToken}
      scriptClassName={settingsScriptFont.className}
    />
  );
}
