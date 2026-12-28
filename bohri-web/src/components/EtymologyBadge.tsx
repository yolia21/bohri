"use client";

import { getEtymologyStyle } from "@/lib/etymology";

interface EtymologyBadgeProps {
  tag: string;
  compact?: boolean;
}

export function EtymologyBadge({ tag, compact = false }: EtymologyBadgeProps) {
  const style = getEtymologyStyle(tag);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-tight ${style.bgClass} ${style.textClass} ${style.borderClass}`}
      title={tag}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: style.hex }}
      />
      <span>{compact ? style.shortLabel : tag}</span>
    </span>
  );
}
