# Al Irha Goat Ranch — website + CMS

Next.js 15 (App Router) · TypeScript · MongoDB Atlas (Mongoose) · Tailwind CSS v4 · Cloudinary · Vercel

- **Public site:** a minimal home page (hero, short introduction, goat listing). About Us, Palai, Breeding, Breeds, Gallery and Contact are separate pages, linked from the navbar and the footer.
- **CMS:** at `/admin`. There is no public link to it. It manages goats (with **+ Add detail**), the homepage, pages, breeds, services, the gallery, the media library, site settings and SEO.
- **Foundation for a future CRM:** each module is a model + Zod schema + registry entry (`src/lib/resources.ts`), so modules such as enquiries, palai customers and payments can be added without touching the website.

## 1. Local setup

```bash
npm install
cp .env.example .env.local      # fill in the values (see below)
npm run seed                    # loads Al Irha's initial content + creates the first admin
npm run dev                     # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

If `MONGODB_URI` is not set, the public site still renders the seed content as a read-only preview, and the admin shows a "database not connected" banner.

### Environment variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Atlas connection string. Use a **dedicated database user** with `readWrite` on this database only, not the Atlas admin user. |
| `AUTH_SECRET` | 32+ random characters for signing sessions: `openssl rand -base64 48` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used once by `npm run seed` / `npm run create-admin`. Remove the password from the env file afterwards. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Persistent image/video storage. |
| `CLOUDINARY_FOLDER` | Folder for uploads (default `al-irha`). |
| `NEXT_PUBLIC_SITE_URL` | Production domain, e.g. `https://alirhagoatranch.com`. It can also be set in Admin → Site settings. |

No secret uses a `NEXT_PUBLIC_` prefix. Only the public site URL does.

## 2. Deploy to Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Add the environment variables above for Production. Use separate values for Preview and Development: a different `AUTH_SECRET` and ideally a separate Atlas database.
3. In Atlas → Network Access, allow Vercel's egress. On the shared/Flex tier this usually means `0.0.0.0/0` combined with a strong, dedicated DB user. On a dedicated tier, use Vercel Secure Compute / static IPs.
4. Deploy, then run `npm run seed` once against the production database from your machine, using production env values.
5. Admin → Site settings → set **Production domain**.

Admin edits refresh the public pages immediately (`revalidatePath`). Public pages are otherwise cached (ISR), so the site stays fast on the free tier.

## 3. Using the CMS

- **Goats:** add photos and an optional video, set the tag, breed, sex and sale status, and choose whether to show the price. Use **+ Add detail** for Age, Weight, Height, Born and so on. Only details you add appear on the card. Mark a goat reserved or sold straight from the list.
- **Homepage:** hero text and photo/video, the intro paragraph, key facts, and the goat-listing heading. Each section can be shown or hidden.
- **Pages / Breeds / Services:** Markdown content, images, FAQs, SEO and social fields, plus publish/draft status and display order. The `palai` and `breeding` service slugs power the Palai and Breeding menu pages. A page with slug `about-us` becomes "About Us".
- **Trash:** deleting a page, goat, breed, service or gallery item moves it to Trash, where you can restore it. Delete it from Trash to remove it permanently.
- **Media library:** uploads go straight from the browser to Cloudinary using a signed request, then get registered in MongoDB. Deleting a file removes it from Cloudinary and the database, and also clears it from every page that used it. The delete dialog lists those places first.
- **Slug changes:** changing the slug of a published page, breed or service automatically adds a permanent redirect from the old URL.

## 4. Search engines

- `/sitemap.xml` is generated from published, indexable content, with images. `/robots.txt` points to it and disallows `/admin` and `/api`.
- Every page has its own title, description, canonical URL, Open Graph data and optional noindex, all editable in the CMS.
- JSON-LD covers LocalBusiness + WebSite (site-wide), WebPage + BreadcrumbList (inner pages) and FAQPage (pages with FAQs). It uses only facts from Site settings. Add latitude/longitude only after checking them on Google Maps.
- **Submitting the sitemap:** Google Search Console → add the domain property → Sitemaps → enter `sitemap.xml`. Bing Webmaster Tools → Import from Search Console, or add the sitemap manually.
- Check the structured data with Google's Rich Results Test and the Schema.org validator before launch. Google currently shows FAQ rich results only for a few authoritative sites, so FAQ markup mainly helps machines understand the page. None of this guarantees indexing, rankings or AI citations.

## 5. Scripts

| Command | What it does |
|---|---|
| `npm run seed` | Adds the initial content (safe to rerun; `-- --force` resets Homepage + Settings) |
| `npm run create-admin` | Creates an admin or resets a password; resetting signs out all sessions |
| `npm run backup` | Exports every collection to `backups/<timestamp>/` |
| `npm run lint` | Type-checks the project |

## 6. Project structure

```
src/app/(site)/          public pages (server components, ISR)
src/app/admin/           CMS (login + protected panel)
src/app/api/             route handlers: auth, generic CRUD, singletons, media
src/components/site/     public UI
src/components/admin/    CMS UI (fields, media picker, editor, lists, forms)
src/lib/                 db, auth, schemas (Zod), resources registry, storage, SEO, queries
src/models/              Mongoose models
scripts/                 seed, create-admin, backup
public/brand, public/seed  logo files, initial photos and clips
```

See **SECURITY.md** for the security model, crypto inventory and backup/recovery steps.
# al_irha_goat_ranch
