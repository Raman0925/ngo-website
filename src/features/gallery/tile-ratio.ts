/** Tile shapes on /gallery, mixed for a natural masonry rhythm. */
const TILE_RATIOS = ["4/3", "3/4", "1/1", "3/2"] as const;

type TileRatio = (typeof TILE_RATIOS)[number];

/**
 * The tile shape for a photo, picked from its key (see entryKey) rather than its position,
 * so a photo keeps its shape when uploaded photos arrive in front of it.
 */
export function tileRatio(key: string): TileRatio {
  // A small string hash: the same key always gives the same number.
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return TILE_RATIOS[hash % TILE_RATIOS.length] ?? "4/3";
}
