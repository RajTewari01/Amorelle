import type { Metadata } from "next";
import { StudioSettingsView } from "@/components/settings/StudioSettingsView";
import { settingsScriptFont } from "@/lib/settingsFont";
import { extractGiftToken } from "@/lib/settingsPageHelpers";

export const metadata: Metadata = {
  title: 'Bloom Studio — 22,000 Times "I Love You"',
  description: "Calibrate bloom openness, close-up macro zoom, and defaults."
};

interface StudioPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SettingsStudioPage({ searchParams }: StudioPageProps) {
  const giftToken = await extractGiftToken(searchParams);
  return (
    <StudioSettingsView
      giftToken={giftToken}
      scriptClassName={settingsScriptFont.className}
    />
  );
}
