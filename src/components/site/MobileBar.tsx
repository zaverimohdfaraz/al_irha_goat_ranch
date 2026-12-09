import { IconPhone, IconWhatsApp } from "../Icons";
import { telLink, waLink } from "@/lib/format";
import type { SettingsDTO } from "@/lib/types";

/** Sticky Call / WhatsApp bar on phones (most visitors come from Instagram on mobile). */
export function MobileBar({ settings }: { settings: SettingsDTO }) {
  const phone = settings.phones[0];
  const wa = waLink(settings.whatsapp, `Hi, I found your number on ${settings.siteName} website.`);
  if (!phone && !wa) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-ink bg-white pb-[env(safe-area-inset-bottom)] sm:hidden">
      {phone && (
        <a href={telLink(phone)} className="flex items-center justify-center gap-2 py-3.5 text-[15px] font-semibold text-ink">
          <IconPhone /> Call
        </a>
      )}
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-ink py-3.5 text-[15px] font-semibold text-white">
          <IconWhatsApp /> WhatsApp
        </a>
      )}
    </div>
  );
}
