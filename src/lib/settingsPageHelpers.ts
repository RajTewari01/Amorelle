import type { SpeciesKey } from "@/types/garden";

const VALID_SPECIES: ReadonlySet<string> = new Set<SpeciesKey>([
  "rose",
  "lotus",
  "sunflower",
  "lily",
  "sakura",
  "bouquet"
]);

export function buildSettingsHref(
  path: string,
  giftToken: string | null,
  species?: SpeciesKey | null
): string {
  const params = new URLSearchParams();
  if (giftToken) params.set("g", giftToken);
  if (species) params.set("sp", species);
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function extractGiftToken(
  searchParams: Promise<Record<string, string | string[] | undefined>>
): Promise<string | null> {
  const params = await searchParams;
  const gRaw = Array.isArray(params.g) ? params.g[0] : params.g;
  return typeof gRaw === "string" && gRaw.length > 0 ? gRaw : null;
}

export function extractSpeciesFromParams(
  params: Record<string, string | string[] | undefined>
): SpeciesKey | null {
  const spRaw = Array.isArray(params.sp) ? params.sp[0] : params.sp;
  return typeof spRaw === "string" && VALID_SPECIES.has(spRaw)
    ? (spRaw as SpeciesKey)
    : null;
}

export async function extractSpeciesParam(
  searchParams: Promise<Record<string, string | string[] | undefined>>
): Promise<SpeciesKey | null> {
  return extractSpeciesFromParams(await searchParams);
}
