import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Breed, GalleryItem, Goat, Media, Page as PageModel, Service } from "@/models";
import { PageTitle } from "@/components/admin/AdminShell";
import { isStorageConfigured } from "@/lib/storage";
import { IconPlus } from "@/components/Icons";

export const metadata = { title: "Dashboard" };

type Recent = { _id: unknown; label: string; href: string; updatedAt: Date; kind: string; status?: string };

async function load() {
  await connectDB();
  const live = { deletedAt: null };
  const [pages, pub, draft, media, goats, available, reserved, sold, breeds, services, gallery] = await Promise.all([
    PageModel.countDocuments(live),
    PageModel.countDocuments({ ...live, status: "published" }),
    PageModel.countDocuments({ ...live, status: "draft" }),
    Media.countDocuments(),
    Goat.countDocuments(live),
    Goat.countDocuments({ ...live, status: "published", saleStatus: "available" }),
    Goat.countDocuments({ ...live, status: "published", saleStatus: "reserved" }),
    Goat.countDocuments({ ...live, status: "published", saleStatus: "sold" }),
    Breed.countDocuments(live),
    Service.countDocuments(live),
    GalleryItem.countDocuments(live),
  ]);
  const pick = "updatedAt status title name tag slug caption";
  const [rg, rp, rb, rs] = await Promise.all([
    Goat.find(live).sort({ updatedAt: -1 }).limit(5).select(pick).lean(),
    PageModel.find(live).sort({ updatedAt: -1 }).limit(5).select(pick).lean(),
    Breed.find(live).sort({ updatedAt: -1 }).limit(5).select(pick).lean(),
    Service.find(live).sort({ updatedAt: -1 }).limit(5).select(pick).lean(),
  ]);
  const recent: Recent[] = [
    ...rg.map((g) => ({ _id: g._id, kind: "Goat", status: g.status, updatedAt: g.updatedAt as Date, href: `/admin/goats/${g._id}`, label: [g.tag && `#${g.tag}`, g.name].filter(Boolean).join(" ") || "Goat" })),
    ...rp.map((p) => ({ _id: p._id, kind: "Page", status: p.status, updatedAt: p.updatedAt as Date, href: `/admin/pages/${p._id}`, label: p.title })),
    ...rb.map((b) => ({ _id: b._id, kind: "Breed", status: b.status, updatedAt: b.updatedAt as Date, href: `/admin/breeds/${b._id}`, label: b.name })),
    ...rs.map((s) => ({ _id: s._id, kind: "Service", status: s.status, updatedAt: s.updatedAt as Date, href: `/admin/services/${s._id}`, label: s.title })),
  ]
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
    .slice(0, 8);
  return { pages, pub, draft, media, goats, available, reserved, sold, breeds, services, gallery, recent };
}

export default async function Dashboard() {
  if (!isDbConfigured()) {
    return (
      <>
        <PageTitle title="Dashboard" />
        <div className="card p-6 text-[15px]">
          <p className="font-semibold">Connect the database to start editing.</p>
          <p className="mt-2 text-muted">Copy <code>.env.example</code> to <code>.env.local</code>, add your MongoDB Atlas connection string, then run <code>npm run seed</code>.</p>
        </div>
      </>
    );
  }
  const d = await load();
  const stats = [
    { label: "Goats available", value: d.available, href: "/admin/goats", sub: `${d.reserved} reserved · ${d.sold} sold` },
    { label: "Total pages", value: d.pages, href: "/admin/pages", sub: `${d.pub} published · ${d.draft} draft` },
    { label: "Published pages", value: d.pub, href: "/admin/pages" },
    { label: "Draft pages", value: d.draft, href: "/admin/pages" },
    { label: "Media files", value: d.media, href: "/admin/media" },
    { label: "Breeds · Services · Gallery", value: `${d.breeds} · ${d.services} · ${d.gallery}`, href: "/admin/breeds" },
  ];
  return (
    <>
      <PageTitle title="Dashboard" description="An overview of the website's content." />
      {!isStorageConfigured() && (
        <p className="mb-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Media uploads are switched off until the <code>CLOUDINARY_*</code> environment variables are set.
        </p>
      )}
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="card block p-4 transition hover:border-navy sm:p-5">
              <p className="text-[13px] text-muted">{s.label}</p>
              <p className="mt-1 text-2xl font-bold sm:text-3xl">{s.value}</p>
              {s.sub && <p className="mt-1 text-xs text-muted">{s.sub}</p>}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card">
          <h2 className="border-b border-line px-5 py-4 font-bold">Recent updates</h2>
          {d.recent.length ? (
            <ul className="divide-y divide-line">
              {d.recent.map((r) => (
                <li key={String(r._id)}>
                  <Link href={r.href} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-sand/50">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{r.label}</span>
                      <span className="text-xs text-muted">{r.kind}{r.status === "draft" ? " · draft" : ""}</span>
                    </span>
                    <time className="shrink-0 text-xs text-muted" dateTime={new Date(r.updatedAt).toISOString()}>
                      {new Date(r.updatedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-8 text-center text-muted">Nothing yet.</p>
          )}
        </section>
        <section className="card p-5">
          <h2 className="font-bold">Quick actions</h2>
          <div className="mt-4 grid gap-2">
            <Link href="/admin/goats/new" className="btn-ink justify-start"><IconPlus /> Add a goat</Link>
            <Link href="/admin/media" className="btn border border-line bg-white justify-start hover:bg-sand"><IconPlus /> Upload photos</Link>
            <Link href="/admin/gallery/new" className="btn border border-line bg-white justify-start hover:bg-sand"><IconPlus /> Add to gallery</Link>
            <Link href="/admin/pages/new" className="btn border border-line bg-white justify-start hover:bg-sand"><IconPlus /> New page</Link>
            <Link href="/admin/homepage" className="btn border border-line bg-white justify-start hover:bg-sand">Edit homepage</Link>
          </div>
        </section>
      </div>
    </>
  );
}
