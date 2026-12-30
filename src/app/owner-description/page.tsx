import type { Metadata } from "next";
import { OwnerDescriptionView } from "@/components/settings/OwnerDescriptionView";
import { settingsScriptFont } from "@/lib/settingsFont";
import { extractGiftToken, extractSpeciesParam } from "@/lib/settingsPageHelpers";

export const metadata: Metadata = {
  title: 'Owner Description & Portfolio — Amorelle',
  description:
    "Biswadeep Tewari (Alypion) portfolio, verified social and project links, and raw Amorelle Android APK download."
};

interface OwnerDescriptionPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function OwnerDescriptionPage({
  searchParams
}: OwnerDescriptionPageProps) {
  const giftToken = await extractGiftToken(searchParams);
  const species = await extractSpeciesParam(searchParams);
  return (
    <OwnerDescriptionView
      giftToken={giftToken}
      species={species}
      scriptClassName={settingsScriptFont.className}
      backPath="/"
    />
  );
}
