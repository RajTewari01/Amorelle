import type { Metadata } from "next";
import { SettingsView } from "@/components/SettingsView";
import { settingsScriptFont } from "@/lib/settingsFont";
import { extractGiftToken } from "@/lib/settingsPageHelpers";

export const metadata: Metadata = {
  title: 'Settings — 22,000 Times "I Love You"',
  description: "Configure Auto-Spin, Close-Up macro view, backdrop color, and flower themes."
};

interface SettingsPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const giftToken = await extractGiftToken(searchParams);
  return (
    <SettingsView
      giftToken={giftToken}
      scriptClassName={settingsScriptFont.className}
    />
  );
}
