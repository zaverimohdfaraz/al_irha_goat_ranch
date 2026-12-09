"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ClientApiError } from "./client-api";
import { useToast } from "./Toast";
import { useConfirm } from "./Confirm";
import { Section, Spinner, TextField } from "./fields";

export function AccountSecurity() {
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const change = async () => {
    if (next !== repeat) return setErrors({ repeat: "Passwords don't match" });
    setBusy(true);
    setErrors({});
    try {
      await api("/api/admin/account", { method: "POST", json: { action: "password", currentPassword: current, newPassword: next } });
      setCurrent("");
      setNext("");
      setRepeat("");
      toast("success", "Password changed. Other devices have been signed out.");
    } catch (e) {
      const err = e as ClientApiError;
      setErrors(err.fields ?? {});
      toast("error", err.message);
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    if (!(await confirm({ title: "Sign out on all devices?", message: "Every session, including this one, will end. You'll need to sign in again.", confirmLabel: "Sign out everywhere", danger: true }))) return;
    await api("/api/admin/account", { method: "POST", json: { action: "revoke" } }).catch(() => {});
    router.replace("/admin/login");
  };

  return (
    <Section title="Account security" description="Changing your password signs out every other device.">
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="Current password" type="password" value={current} onChange={setCurrent} error={errors.currentPassword} />
        <TextField label="New password" type="password" value={next} onChange={setNext} hint="At least 10 characters" error={errors.newPassword} />
        <TextField label="Repeat new password" type="password" value={repeat} onChange={setRepeat} error={errors.repeat} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={change} disabled={busy || !current || next.length < 10} className="btn-ink">
          {busy && <Spinner />} Change password
        </button>
        <button type="button" onClick={revoke} className="btn border border-line bg-white text-sold hover:bg-red-50">
          Sign out on all devices
        </button>
      </div>
    </Section>
  );
}
