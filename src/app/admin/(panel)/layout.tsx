import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Admin } from "@/models";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  // Server-side check (middleware already verified the cookie signature; this also checks revocation).
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (isDbConfigured()) {
    await connectDB();
    const admin = await Admin.findById(session.sub).select("sessionVersion").lean();
    if (!admin || (admin.sessionVersion ?? 1) !== session.ver) redirect("/admin/login");
  }
  const settings = await getSettings();
  return (
    <AdminShell user={session.email} siteName={settings.siteName} preview={!isDbConfigured()}>
      {children}
    </AdminShell>
  );
}
