import type { ImageAsset } from "~/types";

/**
 * Single registry of every image on the site. To swap an image, change `src`
 * (and alt/credit) here — every page using that key updates automatically.
 * Unsplash photos are placeholders; `field(...)` entries are Sahas' own photos.
 */
const unsplash = (photoId: string, alt: string): Omit<ImageAsset, "id"> => ({
  src: `https://images.unsplash.com/${photoId}`,
  alt,
  credit: "Unsplash",
  license: "Unsplash License",
  sourceUrl: "https://unsplash.com/",
  width: 2400,
  height: 1600,
});

/** Real field photo from Sahas' own work, stored in /public/media/field at 640 and 1280px. */
const field = (name: string, alt: string): Omit<ImageAsset, "id"> => ({
  src: `/media/field/${name}`,
  alt,
  credit: "Sahas Welfare Society",
  license: "Own photography",
  sourceUrl: "https://www.instagram.com/sahas_welfare_society/",
  width: 1280,
  height: 1280,
  widths: [640, 1280],
});

/** Still from one of Sahas' Instagram reels (/public/media/reels, 480px wide, portrait 9:16). */
const reel = (shortcode: string, alt: string): Omit<ImageAsset, "id"> => ({
  src: `/media/reels/${shortcode}.webp`,
  alt,
  credit: "Sahas Welfare Society",
  license: "Own photography",
  sourceUrl: `https://www.instagram.com/reel/${shortcode}/`,
  width: 480,
  height: 853,
});

const registry = {
  /* Own photography — stills from Sahas' Instagram reels (2026) */
  healthCampDoctors: reel(
    "Dc8Wyy3OjPD",
    "Volunteer doctors in white coats standing behind a Sahas banner at a free health camp",
  ),
  healthCampCrowd: reel(
    "DeZMuioOH1S",
    "Villagers waiting to see a doctor at a Sahas free medical camp",
  ),
  stadiumCleanup: reel(
    "DdgRzCtOof7",
    "Sahas volunteers with a row of filled rubbish bags after a stadium clean-up",
  ),
  cleanupBanner: reel(
    "DdUEPCfuk8i",
    "Volunteer holding a Sahas 'Empowering the Community' banner beside collected rubbish bags",
  ),
  cleanupFamily: reel(
    "DdtV_InuxUV",
    "Volunteers and a young child with a Sahas banner and bags of collected waste",
  ),
  litteredSteps: reel("DfcVwdlur-t", "Litter on public steps before a Sahas clean-up"),
  potholeTeam: reel(
    "DdOsjYVuqn_",
    "Sahas volunteers standing beside a freshly filled pothole on the IMT road",
  ),
  roadSafetyDrive: reel(
    "DbiwOHQuIka",
    "Volunteers at a road-safety drive beside a 'wear your seat belt' banner",
  ),
  roadSafetyKids: reel(
    "DcXcqMgO8Nl",
    "Schoolchildren at a road-safety awareness session run by Sahas",
  ),
  roadSafetyGroup: reel(
    "DeEkrK6OEAU",
    "Sahas members gathered on a Rohtak road for a road-safety drive",
  ),
  birdFeeder: reel("DcvUtyuOMOa", "A volunteer fixing a bird feeder and water bowl to a tree"),
  animalFeeding: reel(
    "Dcqe155Ow21",
    "A volunteer carrying food and water for stray animals along a roadside",
  ),
  childrenPlanting: reel("DcZ98fdOufO", "Schoolchildren planting saplings with a Sahas volunteer"),
  kargilPlantation: reel(
    "DbQIZBvOmVT",
    "Sahas volunteers and young cricketers at the Kargil Vijay Diwas plantation, Oxygen Stadium",
  ),
  saplingCare: reel("DfKCcI5u2qU", "Volunteers caring for saplings along a roadside green belt"),
  maintainedSign: reel(
    "DfC3MDVu3IY",
    "A 'Maintained by Sahas' sign beside newly planted trees at a roundabout",
  ),
  schoolTalk: reel("DbADwnOu8-_", "Students in a school hall listening to a Sahas awareness talk"),

  /* Own photography — plantation drive, IMT Rohtak (July 2026) */
  fieldTeam: field(
    "plantation-drive-01",
    "Sahas volunteers and villagers gathered behind a Sahas banner before a plantation drive",
  ),
  fieldPlanting: field(
    "plantation-drive-02",
    "Two volunteers planting a sapling along a boundary wall",
  ),
  fieldTreeGuards: field(
    "plantation-drive-03",
    "Volunteers holding coils of pipe donated for watering newly planted saplings",
  ),
  fieldRow: field(
    "plantation-drive-04",
    "Volunteers planting a long row of saplings beside a dirt road",
  ),
  fieldPair: field("plantation-drive-05", "Two Sahas members firming the soil around a young tree"),
  fieldWatering: field(
    "plantation-drive-06",
    "A volunteer watering a freshly planted sapling with a bucket",
  ),
  fieldDigging: field("plantation-drive-07", "Volunteers digging pits for saplings along a wall"),
  fieldPlantingRow: field(
    "plantation-drive-08",
    "A volunteer pressing soil around a sapling as others plant further down the row",
  ),
  fieldHose: field(
    "plantation-drive-09",
    "Volunteers watering the new plantation with a hose pipe",
  ),

  hero: unsplash(
    "photo-1542810634-71277d95dcbb",
    "Schoolchildren sitting together on the floor of a classroom in India",
  ),
  childrenGroup: unsplash(
    "photo-1497486751825-1233686d5d80",
    "A group of smiling children standing together outside their homes",
  ),
  booksApple: unsplash(
    "photo-1503676260728-1c00da094a0b",
    "A stack of books with a red apple and alphabet blocks on a desk",
  ),
  childrenPeace: unsplash(
    "photo-1488521787991-ed7bbaae773c",
    "Children laughing and making peace signs at the camera",
  ),
  childrenCrowd: unsplash(
    "photo-1509099836639-18ba1795216d",
    "A crowd of joyful children smiling together",
  ),
  donateHands: unsplash(
    "photo-1532629345422-7515f3d16bb6",
    "Open hands holding coins and a note that reads 'make a change'",
  ),
  volunteerShirt: unsplash(
    "photo-1559027615-cd4628902d4a",
    "A volunteer wearing a 'Volunteer' t-shirt at a community event",
  ),
  volunteersPacking: unsplash(
    "photo-1593113598332-cd288d649433",
    "Volunteers unloading and packing boxes of relief supplies",
  ),
  heartHands: unsplash(
    "photo-1469571486292-0ba58a3f068b",
    "Many hands painted red forming a heart shape",
  ),
  reachingHands: unsplash("photo-1544027993-37dbfe43562a", "Two hands reaching towards each other"),
  healthWorker: unsplash(
    "photo-1576765608535-5f04d1e3f289",
    "A health worker giving an elderly woman a vaccination",
  ),
  holdingHands: unsplash(
    "photo-1584515933487-779824d29309",
    "Close-up of two people holding hands in support",
  ),
  volunteerTeam: unsplash(
    "photo-1617450365226-9bf28c04e130",
    "A team of volunteers in orange vests standing in front of a village hut",
  ),
  boyWriting: unsplash(
    "photo-1529390079861-591de354faf5",
    "A young boy concentrating as he writes in his notebook",
  ),
  bookStack: unsplash("photo-1497633762265-9d179a990aa6", "A tall stack of colourful books"),
  womenTogether: unsplash(
    "photo-1491438590914-bc09fcaaf77a",
    "Women laughing and embracing each other",
  ),
  toddlerPlay: unsplash(
    "photo-1516627145497-ae6968895b74",
    "A toddler playing with a toy camera in a bright playroom",
  ),
  handsCircle: unsplash(
    "photo-1531206715517-5c0ba140b2b8",
    "Many hands joined together in a circle as a sign of unity",
  ),
  boyPeeking: unsplash(
    "photo-1504159506876-f8338247a14a",
    "A curious young boy peeking over a wall",
  ),
  friendsSunset: unsplash(
    "photo-1511632765486-a01980e01a18",
    "Friends with arms around each other watching the sunset",
  ),
  youthStudying: unsplash(
    "photo-1523240795612-9a054b0db644",
    "Young people studying together in a library",
  ),
  library: unsplash(
    "photo-1427504494785-3a9ca7044f45",
    "A person walking down a library aisle lined with books",
  ),
  boysDelhi: unsplash(
    "photo-1594708767771-a7502209ff51",
    "Two boys playing in front of Humayun's Tomb in Delhi",
  ),
  seedlings: unsplash(
    "photo-1466692476868-aef1dfb1e735",
    "Green seedlings sprouting in a seed tray",
  ),
  trowel: unsplash(
    "photo-1416879595882-3373a0480b5b",
    "A garden trowel with soil and a potted plant",
  ),
  farming: unsplash(
    "photo-1500651230702-0e2d8a49d4ad",
    "Hands picking fresh strawberries in a farm field",
  ),
  digitalSkills: unsplash(
    "photo-1522202176988-66273c2fd55f",
    "Young women and men laughing while working on laptops",
  ),
  youthGroup: unsplash(
    "photo-1517486808906-6ca8b3f04846",
    "A group of young volunteers sitting together outdoors",
  ),
  foodDistribution: unsplash(
    "photo-1609139003551-ee40f5f73ec0",
    "Masked volunteers handing out food packets to community members",
  ),
  nutrition: unsplash(
    "photo-1606787366850-de6330128bfc",
    "A table full of fresh fruits, vegetables and nutritious food",
  ),
  tailoring: unsplash(
    "photo-1452860606245-08befc0ff44b",
    "Tailoring and craft tools on a worktable",
  ),
} satisfies Record<string, Omit<ImageAsset, "id">>;

export type ImageKey = keyof typeof registry;

export const images: Record<ImageKey, ImageAsset> = Object.fromEntries(
  Object.entries(registry).map(([id, img]) => [id, { id, ...img }]),
) as Record<ImageKey, ImageAsset>;

export function getImage(id: string): ImageAsset {
  const img = (images as Record<string, ImageAsset | undefined>)[id];
  if (!img) throw new Error(`Unknown image id: ${id}`);
  return img;
}

/**
 * URL of an image at (at least) the given width.
 * Local images pick the smallest pre-generated WebP variant ≥ width;
 * Unsplash images are resized on the fly (auto AVIF/WebP via `auto=format`).
 */
export function imageUrl(img: ImageAsset, width: number, height?: number): string {
  if (img.widths && img.widths.length > 0) {
    const w = img.widths.find((x) => x >= width) ?? img.widths[img.widths.length - 1];
    return `${img.src}-${w}.webp`;
  }
  if (!img.src.startsWith("https://images.unsplash.com/")) return img.src;
  const params = new URLSearchParams({ auto: "format", fit: "crop", q: "70", w: String(width) });
  if (height) params.set("h", String(height));
  return `${img.src}?${params.toString()}`;
}
