import {
  ShieldCheckIcon,
  SparklesIcon,
  TrendingUpIcon,
} from "@/app/_components/icons";

export function FeaturedBadge({
  label = "Featured",
  size = "sm",
}: {
  label?: string;
  size?: "sm" | "md";
}) {
  const padding =
    size === "md"
      ? "px-3 py-1 text-xs gap-1.5"
      : "px-2 py-0.5 text-[11px] gap-1";
  return (
    <span
      className={`inline-flex items-center rounded-full border border-featured-border/50 bg-featured text-featured-foreground font-semibold tracking-wide shadow-xs ${padding}`}
    >
      <SparklesIcon className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} />
      <span>{label}</span>
    </span>
  );
}

export function BoostTopBadge({
  label = "Top Area",
  size = "sm",
}: {
  label?: string;
  size?: "sm" | "md";
}) {
  const padding =
    size === "md"
      ? "px-3 py-1 text-xs gap-1.5"
      : "px-2 py-0.5 text-[11px] gap-1";
  return (
    <span
      className={`inline-flex items-center rounded-full bg-slate-900 text-amber-300 dark:bg-amber-300 dark:text-slate-950 font-semibold tracking-wide shadow-xs ${padding}`}
    >
      <TrendingUpIcon className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} />
      <span>{label}</span>
    </span>
  );
}

export function VerifiedBadge({
  label = "Terverifikasi",
  size = "sm",
}: {
  label?: string;
  size?: "sm" | "md";
}) {
  const padding =
    size === "md"
      ? "px-2.5 py-1 text-xs gap-1.5"
      : "px-2 py-0.5 text-[11px] gap-1";
  return (
    <span
      className={`inline-flex items-center rounded-full bg-verified-surface text-verified font-medium ${padding}`}
    >
      <ShieldCheckIcon className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} />
      <span>{label}</span>
    </span>
  );
}
