"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { IconClose, IconMenu, IconPhone, IconWhatsApp } from "../Icons";
import type { NavLink, SettingsDTO } from "@/lib/types";
import { telLink, waLink } from "@/lib/format";

type Props = { links: NavLink[]; settings: SettingsDTO };

export function Navbar({ links, settings }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled && !open;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  const phone = settings.phones[0];
  const wa = waLink(settings.whatsapp);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? "border-b border-line bg-white/95 backdrop-blur" : "bg-transparent"}`}>
      <nav className="section flex h-16 items-center justify-between sm:h-[72px]" aria-label="Main">
        <Link href="/" className="shrink-0" aria-label={`${settings.siteName} home`}>
          <Logo settings={settings} tone={solid ? "dark" : "light"} size="sm" />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`rounded px-3 py-2 text-[15px] font-medium transition ${
                  solid ? "text-ink hover:bg-sand" : "text-white/90 hover:bg-white/10 hover:text-white"
                } ${isActive(l.href) ? (solid ? "bg-navy-50 text-navy" : "bg-white/15 text-white") : ""}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className={`hidden sm:inline-flex ${solid ? "btn-ink" : "btn-ghost-light"} !py-2`}>
              <IconWhatsApp /> WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={`grid size-10 place-items-center rounded-full border lg:hidden ${solid ? "border-line text-ink" : "border-white/40 text-white"}`}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        className={`fixed inset-0 top-16 z-40 flex flex-col bg-navy-900 px-6 pb-10 pt-6 text-white transition-[opacity,visibility] duration-200 sm:top-[72px] lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <ul className="flex flex-col divide-y divide-white/10">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={`flex items-center justify-between py-4 font-display text-2xl ${isActive(l.href) ? "text-white" : "text-white/80"}`}>
                {l.label}
                {isActive(l.href) && <span className="eyebrow text-[11px] text-white/60">here</span>}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
          {phone && (
            <a href={telLink(phone)} className="btn-ghost-light">
              <IconPhone /> Call
            </a>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-white text-ink">
              <IconWhatsApp /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
