import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Breed, Page as PageModel, Service, SiteSettings } from "@/models";
import { PageTitle } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/fields";
import { siteUrl } from "@/lib/seo";

export const metadata = { title: "SEO" };

type Row = { id: string; kind: string; title: string; path: string; href: string; status: string; seoTitle: string; seoDescription: string; shortDescription: string; noindex: boolean; canonicalUrl: string; faqs: number };

export default async function SeoPage() {
  if (!isDbConfigured()) return <PageTitle title="SEO" description="Connect the database first." />;
  await connectDB();
  const live = { deletedAt: null };
  const sel = "title name slug status seoTitle seoDescription shortDescription noindex canonicalUrl faqs";
  const [pages, services, breeds, settings] = await Promise.all([
    PageModel.find(live).select(sel).lean(),
    Service.find(live).select(sel).lean(),
    Breed.find(live).select(sel).lean(),
    SiteSettings.findOne({ key: "site" }).select("siteUrl").lean(),
  ]);
  const base = siteUrl({ siteUrl: settings?.siteUrl ?? "" });
  const r = (kind: string, x: Record<string, unknown>, path: string, href: string): Row => ({
    id: String(x._id),
    kind,
    title: String(x.title ?? x.name),
    path,
    href,
    status: String(x.status),
    seoTitle: String(x.seoTitle ?? ""),
    seoDescription: String(x.seoDescription ?? ""),
    shortDescription: String(x.shortDescription ?? ""),
    noindex: Boolean(x.noindex),
    canonicalUrl: String(x.canonicalUrl ?? ""),
    faqs: Array.isArray(x.faqs) ? x.faqs.length : 0,
  });
  const rows: Row[] = [
    ...pages.map((p) => r("Page", p, `/${p.slug}`, `/admin/pages/${p._id}`)),
    ...services.map((s) => r("Service", s, s.slug === "palai" || s.slug === "breeding" ? `/${s.slug}` : `/services/${s.slug}`, `/admin/services/${s._id}`)),
    ...breeds.map((b) => r("Breed", b, `/breeds/${b.slug}`, `/admin/breeds/${b._id}`)),
  ];
  const desc = (x: Row) => x.seoDescription || x.shortDescription;
  const issues = (x: Row) => [
    !desc(x) && "No description",
    desc(x).length > 165 && "Description long",
    (x.seoTitle || x.title).length > 65 && "Title long",
    x.noindex && "noindex",
    x.canonicalUrl && "Canonical override",
  ].filter(Boolean) as string[];

  return (
    <>
      <PageTitle title="SEO" description="Search titles and descriptions for every public page. Global defaults, business details and the production domain live in Site settings." actions={<Link href="/admin/settings" className="btn-ink">Global SEO settings</Link>} />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <a href="/sitemap.xml" target="_blank" rel="noopener" className="card p-4 hover:border-navy">
          <p className="text-sm font-semibold">Sitemap</p>
          <p className="mt-1 truncate text-xs text-muted">{base}/sitemap.xml</p>
        </a>
        <a href="/robots.txt" target="_blank" rel="noopener" className="card p-4 hover:border-navy">
          <p className="text-sm font-semibold">robots.txt</p>
          <p className="mt-1 truncate text-xs text-muted">{base}/robots.txt</p>
        </a>
        <div className="card p-4 text-xs text-muted">
          <p className="text-sm font-semibold text-ink">Submit to search engines</p>
          Add the sitemap URL in Google Search Console and Bing Webmaster Tools (see README).
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-sand/50 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Page</th>
              <th className="px-4 py-3">Search title</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">FAQs</th>
              <th className="px-4 py-3">Checks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((x) => (
              <tr key={x.id} className="align-top">
                <td className="px-4 py-3">
                  <Link href={x.href} className="font-semibold text-navy hover:underline">{x.title}</Link>
                  <p className="mt-0.5 text-xs text-muted">{x.kind} · {x.path}</p>
                  <div className="mt-1"><StatusBadge status={x.status} /></div>
                </td>
                <td className="max-w-[220px] px-4 py-3">{x.seoTitle || <span className="text-muted">{x.title} (default)</span>}</td>
                <td className="max-w-[280px] px-4 py-3 text-muted"><span className="line-clamp-3">{desc(x) || "—"}</span></td>
                <td className="px-4 py-3">{x.faqs || "—"}</td>
                <td className="px-4 py-3">
                  {issues(x).length ? (
                    <ul className="space-y-1">{issues(x).map((i) => <li key={i} className="rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-900">{i}</li>)}</ul>
                  ) : (
                    <span className="text-xs font-semibold text-ok">✓ Good</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
