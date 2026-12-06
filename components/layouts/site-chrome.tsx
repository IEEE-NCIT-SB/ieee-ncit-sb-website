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
      <Header navGroups={primaryNav} />
      <main className="site-main flex-1">{children}</main>
      <Footer site={site} quickLinks={footerNav.quickLinks} resources={footerNav.resources} />
    </div>
  );
}
