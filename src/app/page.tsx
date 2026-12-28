import type { Metadata } from "next";
import { LoveGardenApp } from "@/components/LoveGardenApp";
import { decodeGiftPayload } from "@/lib/giftCodec";
import { extractSpeciesParam } from "@/lib/settingsPageHelpers";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

interface PageProps {
  readonly searchParams: SearchParams;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const gift = decodeGiftPayload(params.g);
  if (!gift) {
    return {
      title: '22,000 Times "I Love You" — 120 Languages 3D Flower Garden & Bouquet',
      description:
        'A 3D procedural flower garden & bouquet inscribed with "I love you" in 120 languages.'
    };
  }

  return {
    title: `For ${gift.to} — 22,000 Times "I Love You"`,
    description: gift.from
      ? `A 3D flower blooming "I love you" in 120 languages — crafted for ${gift.to} from ${gift.from}.`
      : `A 3D flower blooming "I love you" in 120 languages — crafted for ${gift.to}.`
  };
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const initialGift = decodeGiftPayload(params.g);
  const initialSpeciesParam = await extractSpeciesParam(searchParams);
  return <LoveGardenApp initialGift={initialGift} initialSpeciesParam={initialSpeciesParam} />;
}
