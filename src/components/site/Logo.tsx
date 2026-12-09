import type { SettingsDTO } from "@/lib/types";

type Props = { settings: Pick<SettingsDTO, "siteName" | "shortName" | "logoLight" | "logoDark" | "showWordmark">; tone?: "light" | "dark"; size?: "sm" | "md" | "lg"; layout?: "row" | "stack" };

/** Al Irha lockup: goat-head mark + "AL IRHA / — GOAT RANCH —" wordmark (matches the client's logo). */
export function Logo({ settings, tone = "light", size = "md", layout = "row" }: Props) {
  const media = tone === "light" ? settings.logoLight : settings.logoDark;
  const src = media?.url ?? (tone === "light" ? "/brand/mark-white.png" : "/brand/mark-navy.png");
  const short = settings.shortName || settings.siteName;
  const rest = settings.siteName.toLowerCase().startsWith(short.toLowerCase()) ? settings.siteName.slice(short.length).trim() : "";
  const color = tone === "light" ? "text-white" : "text-navy-900";
  const mark = { sm: "h-9", md: "h-12", lg: "h-24 sm:h-28" }[size];
  const word = { sm: "text-[17px]", md: "text-[22px]", lg: "text-4xl sm:text-5xl" }[size];
  const sub = { sm: "text-[8px]", md: "text-[9.5px]", lg: "text-xs sm:text-sm" }[size];

  return (
    <span className={`inline-flex ${layout === "stack" ? "flex-col items-center text-center" : "items-center gap-2.5"} ${color}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={settings.showWordmark ? "" : settings.siteName} className={`${mark} w-auto shrink-0`} />
      {settings.showWordmark && (
        <span className={`flex flex-col ${layout === "stack" ? "mt-2 items-center" : ""} leading-none`}>
          <span className={`font-brand font-semibold tracking-[0.08em] uppercase ${word}`}>{short}</span>
          {rest && (
            <span className={`font-brand mt-1 flex items-center gap-1.5 uppercase tracking-[0.32em] ${sub}`}>
              <span className="h-px w-3 bg-current opacity-70" />
              {rest}
              <span className="h-px w-3 bg-current opacity-70" />
            </span>
          )}
        </span>
      )}
    </span>
  );
}
