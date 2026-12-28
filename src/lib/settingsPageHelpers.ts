export function buildSettingsHref(path: string, giftToken: string | null): string {
  return giftToken ? `${path}?g=${encodeURIComponent(giftToken)}` : path;
}

export async function extractGiftToken(
  searchParams: Promise<Record<string, string | string[] | undefined>>
): Promise<string | null> {
  const params = await searchParams;
  const gRaw = Array.isArray(params.g) ? params.g[0] : params.g;
  return typeof gRaw === "string" && gRaw.length > 0 ? gRaw : null;
}
