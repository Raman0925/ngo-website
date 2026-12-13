import { fundUtilisation } from "~/content/misc";

const COLORS = ["var(--color-brand)", "var(--color-accent)", "var(--color-gold)"];

export function FundChart() {
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const summary = fundUtilisation.map((f) => `${f.label} ${f.value}%`).join(", ");
  return (
    <figure className="flex flex-col items-center gap-8 sm:flex-row">
      <svg
        viewBox="0 0 200 200"
        className="size-56 shrink-0 -rotate-90"
        role="img"
        aria-label={`Fund utilisation: ${summary}`}
      >
        {fundUtilisation.map((f, i) => {
          const len = (f.value / 100) * c;
          const el = (
            <circle
              key={f.label}
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke={COLORS[i % COLORS.length]}
              strokeWidth="30"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <figcaption>
        <ul className="space-y-3">
          {fundUtilisation.map((f, i) => (
            <li key={f.label} className="flex items-center gap-3">
              <span
                aria-hidden
                className="size-4 rounded-full"
                style={{ background: COLORS[i % COLORS.length] }}
              />
              <span className="font-display text-2xl font-semibold">{f.value}%</span>
              <span className="text-ink-soft">{f.label}</span>
            </li>
          ))}
        </ul>
        <p className="text-ink-soft mt-4 text-sm">
          Financial year 2025–26, as per audited accounts.
        </p>
      </figcaption>
    </figure>
  );
}
