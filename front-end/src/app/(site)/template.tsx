import { SiteScrollReset } from "@/components/site/scroll-reset";

/**
 * Remounts on every navigation: the CSS page transition plays and the scroll
 * position resets to the top. Kept as a server component — only the scroll
 * reset is client-side.
 */
export default function SiteTemplate({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteScrollReset />
      <div className="site-page">{children}</div>
    </>
  );
}
