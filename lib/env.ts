function normalizeUrl(raw: string | undefined, envName: string): string {
  const value = raw?.trim().replace(/\/$/, "");
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${envName}. Configure it in .env (see .env.example).`
    );
  }
  return value;
}

export function getSiteUrl(): string {
  return normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL, "NEXT_PUBLIC_SITE_URL");
}

export function getGameUrl(): string {
  return normalizeUrl(process.env.NEXT_PUBLIC_GAME_URL, "NEXT_PUBLIC_GAME_URL");
}

export function getGameDisplayHost(): string {
  const gameUrl = getGameUrl();
  try {
    return new URL(gameUrl).host;
  } catch {
    return gameUrl;
  }
}

export function getGoogleSiteVerification(): string | undefined {
  const value = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  return value || undefined;
}

export function getWebVitalsEndpoint(): string | undefined {
  const value = process.env.NEXT_PUBLIC_WEB_VITALS_ENDPOINT?.trim();
  return value || undefined;
}
