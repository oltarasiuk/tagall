import { getActiveProviderAttributions } from "../../../server/api/modules/media/constants/provider-attribution.const";

/** TMDB's terms require their approved logo, less prominent than our own branding. */
const TMDB_LOGO_URL =
  "https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg";

/** Server component: which providers are enabled depends on server-only env. */
export function ProviderAttributionFooter() {
  const providers = getActiveProviderAttributions();
  if (providers.length === 0) return null;

  return (
    <footer className="flex flex-col items-center gap-2 border-t bg-background px-8 py-4 text-center text-xs text-muted-foreground">
      <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <li>Data and images from:</li>
        {providers.map(({ provider, label, url }) => (
          <li key={provider}>
            <a
              href={url}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-1 underline underline-offset-2 hover:text-foreground"
            >
              {provider === "tmdb" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={TMDB_LOGO_URL} alt="" className="h-3 w-auto" />
              )}
              {label}
            </a>
          </li>
        ))}
      </ul>
      {providers.map(
        ({ provider, notice }) => notice && <p key={provider}>{notice}</p>,
      )}
    </footer>
  );
}
