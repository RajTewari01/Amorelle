import type { Metadata } from "next";
import { LanguagesSettingsView } from "@/components/settings/LanguagesSettingsView";
import { settingsScriptFont } from "@/lib/settingsFont";
import { extractGiftToken } from "@/lib/settingsPageHelpers";

export const metadata: Metadata = {
  title: 'Languages — 22,000 Times "I Love You"',
  description: 'Browse and spotlight "I love you" across 120 world languages.'
};

interface LanguagesPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SettingsLanguagesPage({
  searchParams
}: LanguagesPageProps) {
  const giftToken = await extractGiftToken(searchParams);
  return (
    <LanguagesSettingsView
      giftToken={giftToken}
      scriptClassName={settingsScriptFont.className}
    />
  );
}
