"use client";

import { useEffect, useState } from "react";
import { api, ClientApiError, idOf } from "../client-api";
import { useToast } from "../Toast";
import { MarkdownField, PairsEditor, Section, Spinner, StringList, TextArea, TextField, Toggle } from "../fields";
import { MediaField, type MediaItem } from "../media";
import { PageTitle } from "../AdminShell";
import type { Pair } from "@/lib/types";

type AnyObj = Record<string, unknown>;

function useSingleton<T extends AnyObj>(key: "home" | "settings", blank: T, toPayload: (v: T) => AnyObj) {
  const toast = useToast();
  const [value, setValue] = useState<T>(blank);
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    api<{ item: T }>(`/api/admin/singleton/${key}`)
      .then(({ item }) => {
        const merged = { ...blank, ...item };
        setValue(merged);
        setSaved(JSON.stringify(merged));
      })
      .catch((e: ClientApiError) => setError(e.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = <K extends keyof T>(k: K, v: T[K]) => setValue((s) => ({ ...s, [k]: v }));
  const save = async () => {
    setSaving(true);
    setFieldErrors({});
    try {
      await api(`/api/admin/singleton/${key}`, { method: "PUT", json: toPayload(value) });
      setSaved(JSON.stringify(value));
      toast("success", "Saved — the website is updated");
    } catch (e) {
      const err = e as ClientApiError;
      if (err.fields) setFieldErrors(err.fields);
      toast("error", err.message);
    } finally {
      setSaving(false);
    }
  };
  return { value, set, loading, saving, save, error, fieldErrors, dirty: JSON.stringify(value) !== saved };
}

function Shell({ title, description, s, children }: { title: string; description: string; s: { loading: boolean; error: string; saving: boolean; save: () => void; dirty: boolean }; children: React.ReactNode }) {
  if (s.loading) return <p className="flex items-center gap-2 py-20 text-muted"><Spinner /> Loading…</p>;
  if (s.error) return <p className="py-16 text-sold">{s.error}</p>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        s.save();
      }}
      className="pb-24"
    >
      <PageTitle
        title={title}
        description={description}
        actions={
          <button type="submit" disabled={s.saving} className="btn-ink hidden sm:flex">
            {s.saving && <Spinner />} Save changes
          </button>
        }
      />
      <div className="max-w-3xl space-y-6">{children}</div>
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white px-4 py-3 lg:left-64 sm:px-6">
        <span className="flex-1 text-xs text-muted">{s.dirty ? "Unsaved changes" : "All changes saved"}</span>
        <button type="submit" disabled={s.saving || !s.dirty} className="btn-ink">
          {s.saving && <Spinner />} Save
        </button>
      </div>
    </form>
  );
}

// ---------------- Homepage ----------------
type Home = {
  heroEyebrow: string; heroTitle: string; heroTagline: string; heroIntro: string; heroImage: MediaItem | null; heroVideo: MediaItem | null; ctaLabel: string; ctaHref: string;
  showStats: boolean; showIntro: boolean; introHeading: string; introBody: string; introHighlights: Pair[]; showGoats: boolean; goatsHeading: string; goatsNote: string;
};
const homeBlank: Home = { heroEyebrow: "", heroTitle: "", heroTagline: "", heroIntro: "", heroImage: null, heroVideo: null, ctaLabel: "", ctaHref: "", showStats: true, showIntro: true, introHeading: "", introBody: "", introHighlights: [], showGoats: true, goatsHeading: "", goatsNote: "" };

export function HomepageForm() {
  const s = useSingleton<Home>("home", homeBlank, (v) => ({ ...v, heroImage: idOf(v.heroImage), heroVideo: idOf(v.heroVideo), introHighlights: v.introHighlights.filter((h) => h.label.trim()) }));
  const v = s.value;
  return (
    <Shell title="Homepage" description="The home page is kept minimal: hero, a short introduction, and the goat listing." s={s}>
      <Section title="Hero" description="The first thing visitors see.">
        <TextField label="Small line above the title" value={v.heroEyebrow} onChange={(x) => s.set("heroEyebrow", x)} placeholder="Tulshi · Padgha · Maharashtra" />
        <TextField label="Title" value={v.heroTitle} onChange={(x) => s.set("heroTitle", x)} placeholder="Al Irha Goat Ranch" />
        <TextField label="Tagline (speciality)" value={v.heroTagline} onChange={(x) => s.set("heroTagline", x)} placeholder="Goat Palai" />
        <TextArea label="Short introduction" value={v.heroIntro} onChange={(x) => s.set("heroIntro", x)} rows={3} maxLength={600} />
        <div className="grid gap-5 sm:grid-cols-2">
          <MediaField label="Hero photo" value={v.heroImage} onChange={(x) => s.set("heroImage", x)} hint="Use a goat photo with no people in it." />
          <MediaField label="Hero video (optional)" accept="video" value={v.heroVideo} onChange={(x) => s.set("heroVideo", x)} hint="Short, muted loop. Replaces the photo; the photo is used as its poster." />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Button text" value={v.ctaLabel} onChange={(x) => s.set("ctaLabel", x)} placeholder="See our goats" />
          <TextField label="Button link" value={v.ctaHref} onChange={(x) => s.set("ctaHref", x)} placeholder="#goats" error={s.fieldErrors.ctaHref} />
        </div>
        <Toggle label="Show goat counts (available / reserved / sold)" checked={v.showStats} onChange={(x) => s.set("showStats", x)} />
      </Section>

      <Section title="Introduction & speciality" aside={<Toggle label="Show" checked={v.showIntro} onChange={(x) => s.set("showIntro", x)} />}>
        <TextField label="Heading" value={v.introHeading} onChange={(x) => s.set("introHeading", x)} />
        <MarkdownField label="Text" value={v.introBody} onChange={(x) => s.set("introBody", x)} rows={5} hint="Keep it to a short paragraph — details belong on the About, Palai and Breeding pages." />
        <PairsEditor label="Key facts" value={v.introHighlights} onChange={(x) => s.set("introHighlights", x)} suggestions={["Speciality", "Palai", "Breeding", "Setup", "Location"]} addLabel="Add fact" max={8} />
      </Section>

      <Section title="Goat listing" aside={<Toggle label="Show" checked={v.showGoats} onChange={(x) => s.set("showGoats", x)} />}>
        <TextField label="Heading" value={v.goatsHeading} onChange={(x) => s.set("goatsHeading", x)} placeholder="Goats at the ranch" />
        <TextField label="Note" value={v.goatsNote} onChange={(x) => s.set("goatsNote", x)} placeholder="Prices and availability change as goats sell…" />
      </Section>
    </Shell>
  );
}

// ---------------- Site settings & SEO ----------------
type Settings = {
  siteName: string; shortName: string; tagline: string; logoLight: MediaItem | null; logoDark: MediaItem | null; showWordmark: boolean; phones: string[]; whatsapp: string; email: string;
  address: string; locationLabel: string; mapsUrl: string; mapEmbedQuery: string; hours: string; instagram: string; youtube: string; facebook: string; footerDescription: string; footerNote: string;
  enquiryTemplate: string; siteUrl: string; geoLat: number | null; geoLng: number | null; openingHoursSpec: string; seoDefaultTitle: string; seoDefaultDescription: string; seoKeywords: string; ogImage: MediaItem | null;
};
const settingsBlank: Settings = {
  siteName: "Al Irha Goat Ranch", shortName: "", tagline: "", logoLight: null, logoDark: null, showWordmark: true, phones: [], whatsapp: "", email: "", address: "", locationLabel: "", mapsUrl: "", mapEmbedQuery: "",
  hours: "", instagram: "", youtube: "", facebook: "", footerDescription: "", footerNote: "", enquiryTemplate: "", siteUrl: "", geoLat: null, geoLng: null, openingHoursSpec: "", seoDefaultTitle: "", seoDefaultDescription: "", seoKeywords: "", ogImage: null,
};
const settingsPayload = (v: Settings) => ({
  ...v,
  logoLight: idOf(v.logoLight),
  logoDark: idOf(v.logoDark),
  ogImage: idOf(v.ogImage),
  phones: v.phones.map((p) => p.trim()).filter(Boolean),
  geoLat: v.geoLat === null || (v.geoLat as unknown) === "" ? null : Number(v.geoLat),
  geoLng: v.geoLng === null || (v.geoLng as unknown) === "" ? null : Number(v.geoLng),
});
const num = (x: string) => (x === "" ? null : Number(x));

export function SettingsForm({ extra }: { extra?: React.ReactNode }) {
  const s = useSingleton<Settings>("settings", settingsBlank, settingsPayload);
  const v = s.value;
  const e = s.fieldErrors;
  return (
    <Shell title="Site settings" description="Business details used across the header, footer, contact page and search results." s={s}>
      <Section title="Brand">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Business name" value={v.siteName} onChange={(x) => s.set("siteName", x)} error={e.siteName} />
          <TextField label="Short name" value={v.shortName} onChange={(x) => s.set("shortName", x)} placeholder="Al Irha" hint="Large word in the logo; the rest of the name goes underneath." />
        </div>
        <TextField label="Tagline" value={v.tagline} onChange={(x) => s.set("tagline", x)} />
        <div className="grid gap-5 sm:grid-cols-2">
          <MediaField label="Logo for dark backgrounds (white)" value={v.logoLight} onChange={(x) => s.set("logoLight", x)} />
          <MediaField label="Logo for light backgrounds (navy)" value={v.logoDark} onChange={(x) => s.set("logoDark", x)} />
        </div>
        <Toggle label="Show name next to the logo" hint="Turn off if your uploaded logo already includes the name." checked={v.showWordmark} onChange={(x) => s.set("showWordmark", x)} />
      </Section>

      <Section title="Contact">
        <StringList label="Phone numbers" value={v.phones} onChange={(x) => s.set("phones", x)} addLabel="Add number" placeholder="8652535823" max={5} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="WhatsApp number" value={v.whatsapp} onChange={(x) => s.set("whatsapp", x)} placeholder="918652535823" hint="With country code, digits only." error={e.whatsapp} />
          <TextField label="Email (optional)" type="email" value={v.email} onChange={(x) => s.set("email", x)} error={e.email} />
        </div>
        <TextArea label="Enquiry message template" value={v.enquiryTemplate} onChange={(x) => s.set("enquiryTemplate", x)} rows={2} hint="Pre-filled WhatsApp message when someone taps Enquire. {goat} is replaced with the goat's tag and name." />
      </Section>

      <Section title="Location">
        <TextArea label="Address" value={v.address} onChange={(x) => s.set("address", x)} rows={2} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Short location" value={v.locationLabel} onChange={(x) => s.set("locationLabel", x)} placeholder="Tulshi, Padgha · Bhiwandi, Maharashtra" />
          <TextField label="Visiting hours" value={v.hours} onChange={(x) => s.set("hours", x)} placeholder="Open 24 hours · please call before visiting" />
        </div>
        <TextField label="Google Maps link" value={v.mapsUrl} onChange={(x) => s.set("mapsUrl", x)} error={e.mapsUrl} />
        <TextField label="Map search text (for the embedded map)" value={v.mapEmbedQuery} onChange={(x) => s.set("mapEmbedQuery", x)} />
      </Section>

      <Section title="Social media">
        <TextField label="Instagram" value={v.instagram} onChange={(x) => s.set("instagram", x)} error={e.instagram} />
        <TextField label="YouTube" value={v.youtube} onChange={(x) => s.set("youtube", x)} error={e.youtube} />
        <TextField label="Facebook" value={v.facebook} onChange={(x) => s.set("facebook", x)} error={e.facebook} />
      </Section>

      <Section title="Footer">
        <TextArea label="Short description" value={v.footerDescription} onChange={(x) => s.set("footerDescription", x)} rows={2} maxLength={500} />
        <TextField label="Note" value={v.footerNote} onChange={(x) => s.set("footerNote", x)} />
      </Section>

      <Section title="Search engines & structured data" description="Used for Google results, social previews, the sitemap and LocalBusiness structured data. Only enter verified facts.">
        <TextField label="Production domain" value={v.siteUrl} onChange={(x) => s.set("siteUrl", x)} placeholder="https://alirhagoatranch.com" error={e.siteUrl} hint="Used for canonical URLs and the sitemap. No trailing slash." />
        <TextField label="Default page title" value={v.seoDefaultTitle} onChange={(x) => s.set("seoDefaultTitle", x)} maxLength={120} />
        <TextArea label="Default description" value={v.seoDefaultDescription} onChange={(x) => s.set("seoDefaultDescription", x)} rows={2} maxLength={320} />
        <TextField label="Keywords (comma separated)" value={v.seoKeywords} onChange={(x) => s.set("seoKeywords", x)} hint="Minor signal only — clear page content matters far more." />
        <MediaField label="Default social share image" value={v.ogImage} onChange={(x) => s.set("ogImage", x)} />
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField label="Latitude" type="number" value={v.geoLat} onChange={(x) => s.set("geoLat", num(x))} hint="Only if verified" error={e.geoLat} />
          <TextField label="Longitude" type="number" value={v.geoLng} onChange={(x) => s.set("geoLng", num(x))} error={e.geoLng} />
          <TextField label="Opening hours (schema)" value={v.openingHoursSpec} onChange={(x) => s.set("openingHoursSpec", x)} placeholder="Mo-Su 00:00-23:59" />
        </div>
      </Section>
      {extra}
    </Shell>
  );
}
