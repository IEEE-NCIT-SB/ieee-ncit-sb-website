import { Header } from "@/components/layouts/header";
import { Footer } from "@/components/layouts/footer";
import { getPrimaryNav, getFooterNav } from "@/lib/navigation";

export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const [primaryNav, footerNav] = await Promise.all([getPrimaryNav(), getFooterNav()]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header navItems={primaryNav} />
      <main className="site-main flex-1">{children}</main>
      <Footer quickLinks={footerNav.quickLinks} resources={footerNav.resources} />
    </div>
  );
}
