import type { Metadata } from "next";
import { BackgroundSettingsView } from "@/components/settings/BackgroundSettingsView";
import { extractGiftToken } from "@/lib/settingsPageHelpers";

export const metadata: Metadata = {
  title: 'Background Color — 22,000 Times "I Love You"',
  description: "Create a custom gradient or choose a background color by theme."
};

interface BackgroundPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SettingsBackgroundPage({
  searchParams
}: BackgroundPageProps) {
  const giftToken = await extractGiftToken(searchParams);
  return <BackgroundSettingsView giftToken={giftToken} />;
}
