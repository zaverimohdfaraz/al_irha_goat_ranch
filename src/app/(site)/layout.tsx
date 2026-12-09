import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { getSettings } from "@/lib/queries";
import { getNavigation } from "@/lib/nav";
import { JsonLd } from "@/components/site/JsonLd";
import { businessJsonLd } from "@/lib/structured-data";

export const revalidate = 3600; // CMS changes refresh instantly via revalidatePath; this is a safety net.

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, nav] = await Promise.all([getSettings(), getNavigation()]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Navbar links={nav.main} settings={settings} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer settings={settings} links={nav.main} more={nav.more} />
      <div className="h-[52px] sm:hidden" aria-hidden />
      <MobileBar settings={settings} />
      <JsonLd data={businessJsonLd(settings)} />
    </>
  );
}
