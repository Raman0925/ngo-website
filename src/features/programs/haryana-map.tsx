/**
 * Stylised (not to scale) static SVG map of where Sahas works (our headquarters and nearby villages).
 * No map API or key needed. Edit `districts` to add or move locations.
 */
const districts = [
  { name: "Headquarters", x: 275, y: 245, hq: true },
  { name: "Morkheri", x: 300, y: 205 },
  { name: "Kharak Jatan", x: 240, y: 280 },
];

export function HaryanaMap() {
  return (
    <figure>
      <svg viewBox="0 0 420 400" className="w-full" role="img" aria-labelledby="map-title map-desc">
        <title id="map-title">Map of where Sahas works</title>
        <desc id="map-desc">
          Stylised map of Haryana showing where we work: our headquarters and the villages of{" "}
          {districts
            .filter((d) => !d.hq)
            .map((d) => d.name)
            .join(" and ")}
          .
        </desc>
        <path
          d="M40 160 L95 110 L150 95 L215 60 L280 40 L330 55 L345 110 L330 165 L365 215 L355 280 L320 330 L260 360 L215 345 L170 320 L130 290 L95 250 L50 225 Z"
          fill="var(--color-brand-soft)"
          stroke="var(--color-brand)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {districts.map((d) => (
          <g key={d.name}>
            {d.hq && <circle cx={d.x} cy={d.y} r="18" fill="var(--color-accent)" opacity=".2" />}
            <circle
              cx={d.x}
              cy={d.y}
              r={d.hq ? 9 : 7}
              fill={d.hq ? "var(--color-accent)" : "var(--color-brand)"}
              stroke="#fff"
              strokeWidth="2"
            />
            <text
              x={d.x}
              y={d.y - 16}
              textAnchor="middle"
              fontSize="15"
              fontWeight="700"
              fill="var(--color-ink)"
            >
              {d.name}
            </text>
          </g>
        ))}
        <text x="330" y="300" fontSize="13" fill="var(--color-ink-soft)">
          → Delhi
        </text>
      </svg>
      <figcaption className="text-ink-soft mt-2 text-center text-sm">
        Stylised map, not to scale. Our work is centred around our headquarters.
      </figcaption>
    </figure>
  );
}
