import { useMemo, useState } from "react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/cn";
import type { WorkTopic, WorkVideo } from "~/types";
import { ReelCard } from "./reel-card";

interface VideoWallProps {
  videos: WorkVideo[];
  filterable?: boolean;
  /** Number of videos shown before "Show more". */
  pageSize?: number;
  className?: string;
}

/** Filterable, paginated grid of work videos. Inline-playable videos are listed first. */
export function VideoWall({ videos, filterable = true, pageSize = 12, className }: VideoWallProps) {
  const [topic, setTopic] = useState<WorkTopic | "All">("All");
  const [visible, setVisible] = useState(pageSize);

  const topics = useMemo(() => ["All", ...new Set(videos.map((v) => v.topic))] as const, [videos]);
  const filtered = useMemo(() => {
    const list = topic === "All" ? videos : videos.filter((v) => v.topic === topic);
    // Stable sort: videos that play on-site first, then the rest in original (newest-first) order.
    const playsHere = (v: WorkVideo) => (v.youtubeId || v.embeddable ? 0 : 1);
    return [...list].sort((a, b) => playsHere(a) - playsHere(b));
  }, [videos, topic]);
  const shown = filtered.slice(0, visible);

  return (
    <div className={className}>
      {filterable && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter videos by topic">
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              onClick={() => {
                setTopic(t);
                setVisible(pageSize);
              }}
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
      <ul className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((v) => (
          <li key={v.id}>
            <ReelCard video={v} />
          </li>
        ))}
      </ul>
      {filtered.length > visible && (
        <div className="mt-10 text-center">
          <Button type="button" variant="secondary" onClick={() => setVisible((n) => n + pageSize)}>
            Show more videos ({filtered.length - visible} more)
          </Button>
        </div>
      )}
    </div>
  );
}
