import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
  return String(n);
}

export function tierLabel(t: number | null | undefined) {
  switch (t) {
    case 1: return "Quick Win";
    case 2: return "Core";
    case 3: return "Long-term";
    case 4: return "Supporting";
    default: return "Unranked";
  }
}

export function tierColor(t: number | null | undefined) {
  switch (t) {
    case 1: return "bg-emerald-100 text-emerald-800";
    case 2: return "bg-blue-100 text-blue-800";
    case 3: return "bg-amber-100 text-amber-800";
    case 4: return "bg-slate-100 text-slate-700";
    default: return "bg-slate-100 text-slate-600";
  }
}

export function difficultyColor(d: number | null | undefined) {
  if (d == null) return "text-slate-500";
  if (d < 30) return "text-emerald-600";
  if (d < 60) return "text-amber-600";
  return "text-rose-600";
}
