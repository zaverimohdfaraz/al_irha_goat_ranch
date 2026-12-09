import { getSettings } from "@/lib/queries";
import { telLink, waLink } from "@/lib/format";
import { IconPhone, IconWhatsApp } from "../Icons";

export async function ContactCTA({ title = "Come and see the goats", text }: { title?: string; text?: string }) {
  const s = await getSettings();
  const wa = waLink(s.whatsapp, `Hi, I found ${s.siteName} on your website.`);
  return (
    <section className="section pb-16 sm:pb-20">
      <div className="stamp-box flex flex-col gap-6 p-7 sm:p-9 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl">{title}</h2>
          <p className="mt-2 max-w-xl text-muted">{text ?? `${s.locationLabel}. ${s.footerNote}`}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {s.phones[0] && (
            <a href={telLink(s.phones[0])} className="btn-outline">
              <IconPhone /> {s.phones[0]}
            </a>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ink">
              <IconWhatsApp /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
