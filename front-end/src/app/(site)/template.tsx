import { RevealObserver } from "@/components/site/reveal";

/**
 * Remounts on every navigation, so the reveal observer re-scans the new page
 * and the CSS page transition plays. Kept as a server component: only the
 * observer is client-side.
 */
export default function SiteTemplate({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <RevealObserver />
      <div className="site-page">{children}</div>
    </>
  );
}
