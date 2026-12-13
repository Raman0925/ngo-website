const TILE_RATIOS = ["4/3", "3/4", "1/1", "3/2"] as const;

type TileRatio = (typeof TILE_RATIOS)[number];

export function tileRatio(key: string): TileRatio {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return TILE_RATIOS[hash % TILE_RATIOS.length] ?? "4/3";
}
