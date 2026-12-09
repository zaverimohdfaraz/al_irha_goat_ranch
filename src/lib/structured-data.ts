import type { Faq, SettingsDTO } from "./types";
import { absolute, siteUrl } from "./seo";

// Only facts entered in Site Settings are used — nothing is invented (no ratings, no guessed coordinates).
export function businessJsonLd(s: SettingsDTO) {
  const url = siteUrl(s);
  const sameAs = [s.instagram, s.youtube, s.facebook].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${url}/#business`,
        name: s.siteName,
        alternateName: ["Al Irha Goat Farm", s.shortName].filter((n) => n && n !== s.siteName),
        description: s.seoDefaultDescription || s.footerDescription,
        url,
        logo: absolute(s, s.logoDark?.url ?? "/brand/mark-navy.png"),
        image: s.ogImage ? absolute(s, s.ogImage.url) : undefined,
        telephone: s.phones[0] ? `+91${s.phones[0].replace(/\D/g, "").slice(-10)}` : undefined,
        email: s.email || undefined,
        address: s.address
          ? { "@type": "PostalAddress", streetAddress: s.address, addressLocality: "Bhiwandi", addressRegion: "Maharashtra", postalCode: (/\b\d{6}\b/.exec(s.address) ?? [])[0], addressCountry: "IN" }
          : undefined,
        geo: s.geoLat !== null && s.geoLng !== null ? { "@type": "GeoCoordinates", latitude: s.geoLat, longitude: s.geoLng } : undefined,
        hasMap: s.mapsUrl || undefined,
        openingHours: s.openingHoursSpec || undefined,
        sameAs: sameAs.length ? sameAs : undefined,
      },
      { "@type": "WebSite", "@id": `${url}/#website`, url, name: s.siteName, publisher: { "@id": `${url}/#business` }, inLanguage: "en-IN" },
    ],
  };
}

export function webPageJsonLd(s: SettingsDTO, path: string, name: string, description: string, crumbs: { name: string; path: string }[]) {
  const url = absolute(s, path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url, url, name, description, isPartOf: { "@id": `${siteUrl(s)}/#website` }, about: { "@id": `${siteUrl(s)}/#business` } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absolute(s, c.path) })),
      },
    ],
  };
}

export function faqJsonLd(faqs: Faq[]) {
  const clean = faqs.filter((f) => f.question && f.answer);
  if (!clean.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: clean.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") } })),
  };
}
