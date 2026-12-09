"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type Opts = { title: string; message?: React.ReactNode; confirmLabel?: string; danger?: boolean };
const Ctx = createContext<(o: Opts) => Promise<boolean>>(async () => false);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<(Opts & { resolve: (v: boolean) => void }) | null>(null);
  const confirmBtn = useRef<HTMLButtonElement>(null);
  const ask = useCallback((o: Opts) => new Promise<boolean>((resolve) => setState({ ...o, resolve })), []);
  const done = (v: boolean) => {
    state?.resolve(v);
    setState(null);
  };
  useEffect(() => {
    if (!state) return;
    confirmBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && done(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  return (
    <Ctx.Provider value={ask}>
      {children}
      {state && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/50 p-4" onClick={() => done(false)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 id="confirm-title" className="text-lg font-bold">{state.title}</h2>
            {state.message && <div className="mt-2 text-[15px] text-muted">{state.message}</div>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn border border-line bg-white hover:bg-sand" onClick={() => done(false)}>Cancel</button>
              <button ref={confirmBtn} type="button" className={`btn text-white ${state.danger ? "bg-sold hover:bg-red-800" : "bg-ink hover:bg-navy-900"}`} onClick={() => done(true)}>
                {state.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useConfirm = () => useContext(Ctx);
