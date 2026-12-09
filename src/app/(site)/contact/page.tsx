import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/site/PageHeader";
import { IconClock, IconExternal, IconInstagram, IconMail, IconPhone, IconPin, IconWhatsApp, IconYouTube } from "@/components/Icons";
import { telLink, waLink } from "@/lib/format";
import { MapEmbed } from "@/components/site/MapEmbed";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSettings(), { path: "/contact", title: "Contact & Location", description: "Call, WhatsApp or visit Al Irha Goat Ranch in Tulasi village, Padgha (Bhiwandi), Maharashtra. Google Maps directions included." });
}

export default async function ContactPage() {
  const s = await getSettings();
  const wa = waLink(s.whatsapp, `Hi, I found ${s.siteName} on your website.`);
  const embed = s.mapEmbedQuery ? `https://www.google.com/maps?q=${encodeURIComponent(s.mapEmbedQuery)}&output=embed` : "";
  const card = "stamp-box flex gap-4 p-5 sm:p-6";
  return (
    <>
      <PageHeader eyebrow="Contact" title="Visit or call the ranch" intro={s.footerNote} crumbs={[{ name: "Contact", path: "/contact" }]} />
      <section className="section grid gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div className="space-y-5">
          {s.phones.length > 0 && (
            <div className={card}>
              <IconPhone className="mt-1 size-5 text-navy" />
              <div>
                <h2 className="font-display text-xl">Call</h2>
                {s.phones.map((p) => (
                  <a key={p} href={telLink(p)} className="mt-1 block text-lg font-semibold hover:text-navy">{p}</a>
                ))}
              </div>
            </div>
          )}
          {wa && (
            <div className={card}>
              <IconWhatsApp className="mt-1 size-5 text-navy" />
              <div>
                <h2 className="font-display text-xl">WhatsApp</h2>
                <p className="mt-1 text-muted">Send photos, questions or palai enquiries.</p>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ink mt-3">Open WhatsApp</a>
              </div>
            </div>
          )}
          {s.email && (
            <div className={card}>
              <IconMail className="mt-1 size-5 text-navy" />
              <div>
                <h2 className="font-display text-xl">Email</h2>
                <a href={`mailto:${s.email}`} className="mt-1 block font-semibold">{s.email}</a>
              </div>
            </div>
          )}
          {(s.instagram || s.youtube) && (
            <div className="flex flex-wrap gap-2">
              {s.instagram && (
                <a href={s.instagram} target="_blank" rel="noopener noreferrer" className="btn-outline"><IconInstagram /> Instagram</a>
              )}
              {s.youtube && (
                <a href={s.youtube} target="_blank" rel="noopener noreferrer" className="btn-outline"><IconYouTube /> YouTube</a>
              )}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className={card}>
            <IconPin className="mt-1 size-5 text-navy" />
            <div>
              <h2 className="font-display text-xl">Location</h2>
              {s.locationLabel && <p className="mt-1 font-semibold">{s.locationLabel}</p>}
              <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.address}</p>
              {s.hours && (
                <p className="mt-3 flex items-center gap-2 text-[15px]"><IconClock className="size-4 text-navy" /> {s.hours}</p>
              )}
              {s.mapsUrl && (
                <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-navy mt-4">
                  Open in Google Maps <IconExternal />
                </a>
              )}
            </div>
          </div>
          {embed && <MapEmbed src={embed} title={`Map to ${s.siteName}`} />}
        </div>
      </section>
    </>
  );
}
