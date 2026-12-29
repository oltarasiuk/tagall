import { env } from "../../../../../env";
import { providerRegistry, type ProviderRegistryType } from "../providers";
import { PROVIDER_NAMES, type ProviderNameType } from "../types/provider.type";

export type ProviderAttributionType = {
  /** Name to credit, exactly as the provider's terms spell it. */
  label: string;
  /** Backlink. RAWG requires an active link on every page carrying their data. */
  url: string;
  /** Verbatim notice a provider requires next to the credit, if any. */
  notice: string | null;
  /**
   * False for identity-only namespaces (an IMDb id comes from TMDB, a Steam app
   * id from IGDB) and for Google Books, whose terms demand its own branded block
   * beside its results rather than a shared footer line.
   */
  showInFooter: boolean;
};

export const PROVIDER_ATTRIBUTION = {
  tmdb: {
    label: "TMDB",
    url: "https://www.themoviedb.org/",
    notice:
      "This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.",
    showInFooter: true,
  },
  anilist: {
    label: "AniList",
    url: "https://anilist.co/",
    notice: null,
    showInFooter: true,
  },
  openlibrary: {
    label: "Open Library",
    url: "https://openlibrary.org/",
    notice: null,
    showInFooter: true,
  },
  hardcover: {
    label: "Hardcover",
    url: "https://hardcover.app/",
    notice: null,
    showInFooter: true,
  },
  igdb: {
    label: "IGDB",
    url: "https://www.igdb.com/",
    notice: null,
    showInFooter: true,
  },
  rawg: {
    label: "RAWG",
    url: "https://rawg.io/",
    notice: null,
    showInFooter: true,
  },
  bgg: {
    label: "BoardGameGeek",
    url: "https://boardgamegeek.com/",
    notice: "Powered by BGG.",
    showInFooter: true,
  },
  vndb: {
    label: "VNDB",
    url: "https://vndb.org/",
    notice: null,
    showInFooter: true,
  },
  "fanart-tv": {
    label: "Fanart.tv",
    url: "https://fanart.tv/",
    notice: null,
    showInFooter: true,
  },
  steamgriddb: {
    label: "SteamGridDB",
    url: "https://www.steamgriddb.com/",
    notice: null,
    showInFooter: true,
  },
  mangadex: {
    label: "MangaDex",
    url: "https://mangadex.org/",
    notice: null,
    showInFooter: true,
  },
  "google-books": {
    label: "Google Books",
    url: "https://books.google.com/",
    notice: "Powered by Google",
    showInFooter: false,
  },
  imdb: {
    label: "IMDb",
    url: "https://www.imdb.com/",
    notice: null,
    showInFooter: false,
  },
  steam: {
    label: "Steam",
    url: "https://store.steampowered.com/",
    notice: null,
    showInFooter: false,
  },
} as const satisfies Record<ProviderNameType, ProviderAttributionType>;

export type ActiveProviderAttributionType = ProviderAttributionType & {
  provider: ProviderNameType;
};

/** The TMDB adapter is registered under `imdb`, the namespace of its ids. */
const ADAPTER_NAME_OVERRIDES: Partial<Record<ProviderNameType, ProviderNameType>> =
  { tmdb: "imdb" };

/**
 * Artwork sources have no search adapter, so the registry cannot tell whether
 * they are reachable: that follows from their credentials. MangaDex needs none.
 */
export function getEnabledImageProviders(): ProviderNameType[] {
  const providers: ProviderNameType[] = ["mangadex"];
  if (env.FANART_TV_PERSONAL_API_KEY ?? env.FANART_TV_PROJECT_API_KEY) {
    providers.push("fanart-tv");
  }
  if (env.STEAMGRIDDB_API_KEY) providers.push("steamgriddb");
  return providers;
}

/**
 * Only providers that are actually reachable are credited: a footer listing a
 * source whose key is missing would claim a data origin the app never used.
 */
export function getActiveProviderAttributions(
  registry: ProviderRegistryType = providerRegistry,
  imageProviders: ProviderNameType[] = getEnabledImageProviders(),
): ActiveProviderAttributionType[] {
  return PROVIDER_NAMES.filter(
    (provider) =>
      PROVIDER_ATTRIBUTION[provider].showInFooter &&
      (registry.isEnabled(ADAPTER_NAME_OVERRIDES[provider] ?? provider) ||
        imageProviders.includes(provider)),
  ).map((provider) => ({ provider, ...PROVIDER_ATTRIBUTION[provider] }));
}
