import { useMemo, useState } from "react";
import { cn } from "~/lib/cn";
import type { PressClipping, WorkTopic } from "~/types";
import { ClippingCard } from "./clipping-card";
import { ClippingReader } from "./clipping-reader";

interface PressWallProps {
  clippings: PressClipping[];
  /** Show topic filter chips (hide on short teaser lists). */
  filterable?: boolean;
  className?: string;
}

/** Grid of newspaper clippings with optional topic filter and a full-size reader. */
export function PressWall({ clippings, filterable = true, className }: PressWallProps) {
  const [topic, setTopic] = useState<WorkTopic | "All">("All");
  const [open, setOpen] = useState<number | null>(null);

  const topics = useMemo(
    () => ["All", ...new Set(clippings.map((c) => c.topic))] as const,
    [clippings],
  );
  const items = useMemo(
    () => (topic === "All" ? clippings : clippings.filter((c) => c.topic === topic)),
    [clippings, topic],
  );

  return (
    <div className={className}>
      {filterable && topics.length > 2 && (
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter coverage by topic"
        >
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
                topic === t
                  ? "border-brand bg-brand text-white"
                  : "border-line text-ink-soft hover:border-brand hover:text-brand bg-white",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c, i) => (
          <li key={c.slug}>
            <ClippingCard clipping={c} onOpen={() => setOpen(i)} />
          </li>
        ))}
      </ul>
      <ClippingReader items={items} index={open} onIndexChange={setOpen} />
    </div>
  );
}
