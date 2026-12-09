import { SettingsForm } from "@/components/admin/forms/SingletonForms";
import { AccountSecurity } from "@/components/admin/AccountSecurity";
export const metadata = { title: "Site settings" };
export default function Page() {
  return <SettingsForm extra={<AccountSecurity />} />;
}
