"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ToastProvider } from "./Toast";
import { ConfirmProvider } from "./Confirm";
import { IconClose, IconExternal, IconMenu } from "../Icons";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "◧" },
  { href: "/admin/goats", label: "Goats", icon: "◉" },
  { href: "/admin/homepage", label: "Homepage", icon: "⌂" },
  { href: "/admin/pages", label: "Pages", icon: "▤" },
  { href: "/admin/breeds", label: "Breeds", icon: "✦" },
  { href: "/admin/services", label: "Services", icon: "◈" },
  { href: "/admin/gallery", label: "Gallery", icon: "▦" },
  { href: "/admin/media", label: "Media library", icon: "◫" },
  { href: "/admin/settings", label: "Site settings", icon: "⚙" },
  { href: "/admin/seo", label: "SEO", icon: "⌕" },
];

export function AdminShell({ children, user, siteName, preview }: { children: React.ReactNode; user: string; siteName: string; preview?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Link href="/admin" className="flex items-center gap-3 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark-white.png" alt="" className="h-10 w-auto" />
          <span className="leading-tight">
            <span className="block font-display text-lg">{siteName.split(" ").slice(0, 2).join(" ")}</span>
            <span className="eyebrow block text-[10px] text-white/55">Content manager</span>
          </span>
        </Link>
      </div>
      <ul className="flex-1 space-y-0.5 px-3">
        {NAV.map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-[14px] font-medium transition ${active(n.href) ? "bg-white text-navy-900" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
            >
              <span className="w-4 text-center text-base opacity-80" aria-hidden>{n.icon}</span>
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="border-t border-white/10 p-4 text-sm text-white/70">
        <p className="truncate">{user}</p>
        <div className="mt-3 flex gap-2">
          <a href="/" target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10">
            View site <IconExternal className="size-3.5" />
          </a>
          <button type="button" onClick={logout} className="rounded-md border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10">
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <ToastProvider>
      <ConfirmProvider>
        <div className="min-h-svh bg-[#f5f6f8] lg:pl-64">
          <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy-900 lg:block">{nav}</aside>

          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-10 place-items-center rounded-md hover:bg-sand">
              <IconMenu />
            </button>
            <span className="font-display text-lg text-navy-900">{siteName.split(" ").slice(0, 2).join(" ")}</span>
            <a href="/" target="_blank" rel="noopener" aria-label="View site" className="grid size-10 place-items-center rounded-md hover:bg-sand">
              <IconExternal />
            </a>
          </header>

          {open && (
            <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setOpen(false)}>
              <div className="absolute inset-0 bg-ink/50" />
              <aside className="absolute inset-y-0 left-0 w-72 bg-navy-900 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-5 grid size-9 place-items-center rounded-md text-white hover:bg-white/10">
                  <IconClose />
                </button>
                {nav}
              </aside>
            </div>
          )}

          {preview && (
            <div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
              Database not connected — set <code>MONGODB_URI</code> to start editing. The public site is showing preview content.
            </div>
          )}
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
        </div>
      </ConfirmProvider>
    </ToastProvider>
  );
}

export function PageTitle({ title, description, actions, back }: { title: string; description?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && (
          <Link href={back.href} className="mb-2 inline-block text-sm font-semibold text-navy hover:underline">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
