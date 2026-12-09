import type { Metadata } from "next";
import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import { getGoats, getHome, getSettings } from "@/lib/queries";
import { GoatBrowser } from "@/components/site/GoatBrowser";
import { Markdown } from "@/components/site/Markdown";
import { IconArrow, IconPhone, IconWhatsApp } from "@/components/Icons";
import { telLink, waLink } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const m = pageMetadata(s, { path: "/", title: s.seoDefaultTitle || s.siteName, description: s.seoDefaultDescription });
  return { ...m, title: { absolute: s.seoDefaultTitle || s.siteName } };
}

export default async function HomePage() {
  const [home, settings, goats] = await Promise.all([getHome(), getSettings(), getGoats()]);
  const count = (s: string) => goats.filter((g) => g.saleStatus === s).length;
  const stats = [
    { n: count("available"), label: count("available") === 1 ? "goat available" : "goats available" },
    { n: count("reserved"), label: "reserved" },
    { n: count("sold"), label: "sold" },
  ];
  const mark = settings.logoLight?.url ?? "/brand/mark-white.png";
  const wa = waLink(settings.whatsapp, `Hi, I found your number on ${settings.siteName} website.`);
  const heroMedia = home.heroVideo ?? home.heroImage;

  const contactBox = (
<div className="stamp-box p-6 sm:p-7 lg:sticky lg:top-24">
              <h2 className="font-display text-2xl">To buy or ask</h2>
              <p className="mt-2 text-[15px] text-muted">Palai space, breeding enquiries or a goat you saw below — talk to us directly.</p>
              <ul className="mt-5 space-y-2">
                {settings.phones.map((p) => (
                  <li key={p}>
                    <a href={telLink(p)} className="flex items-center gap-3 text-lg font-semibold hover:text-navy">
                      <IconPhone className="size-4 text-navy" /> {p}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ink">
                    <IconWhatsApp /> WhatsApp
                  </a>
                )}
                {settings.mapsUrl && (
                  <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
                    Directions
                  </a>
                )}
              </div>
            </div>
  );

  return (
    <>
      {/* 1 — Hero */}
      <section className="relative isolate overflow-hidden bg-navy-900 text-white lg:grid lg:min-h-[640px] lg:grid-cols-[1.05fr_1fr]">
        <div className="absolute inset-0 -z-10 lg:relative lg:order-2 lg:z-0">
          {heroMedia?.resourceType === "video" ? (
            <video src={heroMedia.url} autoPlay muted loop playsInline className="size-full object-cover" poster={home.heroImage?.url} />
          ) : heroMedia ? (
            <Image src={heroMedia.url} alt={heroMedia.alt || ""} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover object-[50%_35%]" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-b from-navy-900/80 via-navy-900/55 to-navy-900/95 lg:bg-gradient-to-r lg:from-navy-900 lg:via-navy-900/10 lg:to-transparent" />
        </div>

        <div className="section flex min-h-[42svh] flex-col justify-end pb-6 pt-20 sm:min-h-[86svh] sm:pb-12 sm:pt-28 lg:order-1 lg:min-h-0 lg:max-w-none lg:justify-center lg:py-24 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pr-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} alt="" className="hidden h-24 w-auto self-start sm:block" />
          {home.heroEyebrow && <p className="eyebrow mt-3 text-[11px] text-white/70 sm:mt-6 sm:text-xs">{home.heroEyebrow}</p>}
          <h1 className="mt-2 font-display text-[32px] leading-[1.02] sm:mt-3 sm:text-6xl xl:text-7xl">{home.heroTitle || settings.siteName}</h1>
          {home.heroTagline && <p className="mt-2 font-type text-base text-white/90 sm:mt-4 sm:text-2xl">{home.heroTagline}</p>}
          {home.heroIntro && <p className="mt-5 hidden max-w-xl text-[16px] leading-relaxed text-white/80 sm:block sm:text-lg">{home.heroIntro}</p>}

          {home.showStats && goats.length > 0 && (
            <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 sm:mt-7 sm:gap-x-6 sm:gap-y-2">
              {stats.slice(0, 1).map((s) => (
                <div key={s.label} className="flex items-baseline gap-1.5">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-xl sm:text-2xl">{s.n}</dd>
                  <span className="text-[13px] text-white/75 sm:text-[15px]">{s.label}</span>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8 hidden flex-wrap gap-3 sm:flex">
            {home.ctaLabel && home.ctaHref && (
              <a href={home.ctaHref} className="btn bg-white text-ink hover:bg-sand">
                {home.ctaLabel} <IconArrow />
              </a>
            )}
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost-light">
                <IconWhatsApp /> WhatsApp us
              </a>
            )}
          </div>
        </div>
      </section>

      {/* 2 — CMS intro & speciality */}
      {home.showIntro && (home.introHeading || home.introBody || home.introHighlights.length > 0) && (
        <section className="section hidden gap-8 py-16 lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            {home.introHeading && <h2 className="font-display text-3xl leading-tight sm:text-4xl">{home.introHeading}</h2>}
            <Markdown source={home.introBody} className="mt-5" />
            {home.introHighlights.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-dashed border-ink/30 bg-ink/15">
                {home.introHighlights.map((h) => (
                  <div key={h.label} className="bg-white p-4">
                    <dt className="eyebrow text-[11px] text-muted">{h.label}</dt>
                    <dd className="mt-1.5 text-[15px] font-semibold leading-snug">{h.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <aside className="lg:col-span-5">
            {contactBox}
          </aside>
        </section>
      )}

      {/* Goat listing (CMS) */}
      {home.showGoats && (
        <section id="goats" className="scroll-mt-20 border-t border-line bg-sand/60 py-12 sm:py-16">
          <div className="section">
            <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-display text-3xl sm:text-4xl">{home.goatsHeading || "Our goats"}</h2>
              {home.goatsNote && <p className="max-w-md text-[15px] text-muted sm:text-right">{home.goatsNote}</p>}
            </div>
            <GoatBrowser goats={goats} whatsapp={settings.whatsapp} template={settings.enquiryTemplate} />
          </div>
        </section>
      )}

      {/* Contact box + intro text — mobile only, after the goat listing */}
      {home.showIntro && (
        <section className="section pb-4 pt-10 lg:hidden">{contactBox}</section>
      )}
      {home.showIntro && (home.introHeading || home.introBody) && (
        <section className="section py-10 lg:hidden">
          {home.introHeading && <h2 className="font-display text-3xl leading-tight">{home.introHeading}</h2>}
          <Markdown source={home.introBody} className="mt-5" />
          {home.introHighlights.length > 0 && (
            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-dashed border-ink/30 bg-ink/15">
              {home.introHighlights.map((h) => (
                <div key={h.label} className="bg-white p-4">
                  <dt className="eyebrow text-[11px] text-muted">{h.label}</dt>
                  <dd className="mt-1.5 text-[15px] font-semibold leading-snug">{h.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}
    </>
  );
}
