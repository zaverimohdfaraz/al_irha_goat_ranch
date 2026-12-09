import Link from "next/link";
import { Logo } from "./Logo";
import { IconClock, IconFacebook, IconInstagram, IconMail, IconPhone, IconPin, IconWhatsApp, IconYouTube } from "../Icons";
import type { NavLink, SettingsDTO } from "@/lib/types";
import { telLink, waLink } from "@/lib/format";

export function Footer({ settings: s, links, more }: { settings: SettingsDTO; links: NavLink[]; more: NavLink[] }) {
  const socials = [
    { href: s.instagram, label: "Instagram", Icon: IconInstagram },
    { href: s.youtube, label: "YouTube", Icon: IconYouTube },
    { href: s.facebook, label: "Facebook", Icon: IconFacebook },
    { href: waLink(s.whatsapp), label: "WhatsApp", Icon: IconWhatsApp },
  ].filter((x) => x.href);

  return (
    <footer className="bg-navy-900 text-white/80">
      <div className="section grid gap-12 py-14 sm:py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo settings={s} tone="light" size="md" />
          {s.footerDescription && <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/70">{s.footerDescription}</p>}
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-navy-900">
                    <Icon className="size-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 md:col-span-3 md:grid-cols-1">
          <div>
            <h2 className="eyebrow text-white/50">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {[...links, ...more].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[15px] text-white/85 hover:text-white hover:underline underline-offset-4">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="md:col-span-4">
          <h2 className="eyebrow text-white/50">Visit &amp; contact</h2>
          <ul className="mt-4 space-y-4 text-[15px]">
            {s.phones.length > 0 && (
              <li className="flex gap-3">
                <IconPhone className="mt-0.5 size-4 shrink-0 text-white/50" />
                <span className="flex flex-col">
                  {s.phones.map((p) => (
                    <a key={p} href={telLink(p)} className="hover:text-white">{p}</a>
                  ))}
                </span>
              </li>
            )}
            {s.email && (
              <li className="flex gap-3">
                <IconMail className="mt-0.5 size-4 shrink-0 text-white/50" />
                <a href={`mailto:${s.email}`} className="hover:text-white">{s.email}</a>
              </li>
            )}
            {s.address && (
              <li className="flex gap-3">
                <IconPin className="mt-0.5 size-4 shrink-0 text-white/50" />
                <span>
                  {s.address}
                  {s.mapsUrl && (
                    <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1.5 block font-semibold text-white underline underline-offset-4">
                      Open in Google Maps
                    </a>
                  )}
                </span>
              </li>
            )}
            {s.hours && (
              <li className="flex gap-3">
                <IconClock className="mt-0.5 size-4 shrink-0 text-white/50" />
                <span>{s.hours}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="section flex flex-col gap-2 py-6 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {s.siteName}. All rights reserved.</p>
          <div className="relative sm:text-right">
            {s.footerNote && <span className="mr-3">{s.footerNote}</span>}
            Made by{" "}
            <details className="group inline-block">
              <summary className="cursor-pointer list-none font-semibold text-white/80 underline underline-offset-4 hover:text-white [&::-webkit-details-marker]:hidden">
                Nexora Solutions
              </summary>
              <span className="absolute bottom-full left-0 z-10 mb-2 flex w-56 max-w-full flex-col overflow-hidden rounded-md border border-white/15 bg-navy-900 text-left text-[14px] shadow-xl sm:left-auto sm:right-0">
                <a href="https://nexorasoln.com" target="_blank" rel="noopener" className="px-4 py-3 text-white hover:bg-white/10">
                  Visit website
                </a>
                <a href="tel:+918928173115" className="border-t border-white/10 px-4 py-3 text-white hover:bg-white/10">
                  Call 8928173115
                </a>
              </span>
            </details>
          </div>
        </div>
      </div>
    </footer>
  );
}
