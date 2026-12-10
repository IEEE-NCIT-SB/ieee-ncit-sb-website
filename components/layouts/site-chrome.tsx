import { Header } from "@/components/layouts/header";
import { Footer } from "@/components/layouts/footer";
import { getPrimaryNav, getFooterNav } from "@/lib/navigation";
import { resolveSite } from "@/lib/tenant/resolve";

export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const [primaryNav, footerNav, site] = await Promise.all([
    getPrimaryNav(),
    getFooterNav(),
    resolveSite(),
  ]);

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-ieee-blue focus:px-4 focus:font-semibold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-ieee-cyan"
      >
        Skip to main content
      </a>
      <Header navGroups={primaryNav} />
      <main id="main-content" tabIndex={-1} className="site-main flex-1 outline-none">
        {children}
      </main>
      <Footer site={site} quickLinks={footerNav.quickLinks} resources={footerNav.resources} />
    </div>
  );
}
