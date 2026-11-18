import type { WorkVideo } from "~/types";

/**
 * Instagram reels showing Sahas Welfare Society's work, newest first.
 * Each `id` is the reel's shortcode from its URL (instagram.com/reel/<id>/).
 * The cover image must exist at /public/media/reels/<id>.webp (480px wide, 9:16).
 *
 * Playback: `youtubeId` → plays inline from YouTube; `embeddable` → plays inline from
 * Instagram; otherwise the card opens the reel on Instagram (licensed-music reels).
 */
export const INSTAGRAM_PROFILE = "https://www.instagram.com/sahas_welfare_society/";

export const reelUrl = (id: string) => `https://www.instagram.com/reel/${id}/`;
/** Instagram's official embed page for a reel (used only for `embeddable` reels). */
export const reelEmbedUrl = (id: string) => `https://www.instagram.com/p/${id}/embed/`;
export const reelCover = (id: string) => `/media/reels/${id}.webp`;

export const workVideos: WorkVideo[] = [
  {
    id: "DfwyrgWOsH6",
    title: "Cleaning city roundabouts",
    topic: "Cleanliness",
    embeddable: true,
    featured: true,
  },
  { id: "DfcVwdlur-t", title: "A Diwali clean-up beyond our homes", topic: "Cleanliness" },
  { id: "DfM6xJGuYaS", title: "Road-safety lessons for schoolchildren", topic: "Road Safety" },
  { id: "DfKCcI5u2qU", title: "Caring for the saplings we planted", topic: "Environment" },
  { id: "DfC3MDVu3IY", title: "Green spaces for peace of mind", topic: "Environment" },
  { id: "De6j70dOKl_", title: "Clean & green: volunteers at work", topic: "Cleanliness" },
  { id: "DepFGfTOMqy", title: "Civic responsibility in action", topic: "Cleanliness" },
  { id: "DeiaYyRuDmW", title: "Sahas volunteers on the ground", topic: "Community" },
  { id: "DeZMuioOH1S", title: "Free medical camp with our volunteer doctors", topic: "Health" },
  { id: "DeTGsgfuaXR", title: "Civic accountability on our roads", topic: "Road Safety" },
  { id: "DeEkrK6OEAU", title: "Working together for safer roads", topic: "Road Safety" },
  { id: "Dd6oO3DuhIo", title: "Making green the new normal", topic: "Environment" },
  { id: "DdylSVdOCl3", title: "Another day of sapling care", topic: "Environment" },
  {
    id: "DdtV_InuxUV",
    title: "Protecting the environment for the next generation",
    topic: "Environment",
  },
  { id: "DdldhZ5uIFo", title: "Choose life, not drugs — youth awareness", topic: "Health" },
  {
    id: "DdgRzCtOof7",
    title: "Restoring the stadium with a clean-up drive",
    topic: "Cleanliness",
  },
  {
    id: "DdUEPCfuk8i",
    title: "Being morally responsible: community clean-up",
    topic: "Cleanliness",
  },
  { id: "DdOsjYVuqn_", title: "Filling potholes for safer journeys", topic: "Road Safety" },
  {
    id: "DdEDejQOY-H",
    title: "Clean-up and planting drive led by local heroes",
    topic: "Cleanliness",
  },
  { id: "Dc8Wyy3OjPD", title: "Free medical health camp", topic: "Health" },
  { id: "DcvUtyuOMOa", title: "Building bird feeders and water points", topic: "Animal Care" },
  {
    id: "Dcqe155Ow21",
    title: "Serving those who cannot speak for themselves",
    topic: "Animal Care",
  },
  {
    id: "DcjAAfYOj2q",
    title: "Heart in the right place",
    topic: "Community",
    embeddable: true,
    featured: true,
  },
  { id: "DcchaVhu7Ac", title: "The courage to change the times", topic: "Community" },
  {
    id: "DcZ98fdOufO",
    title: "Children and saplings growing together",
    topic: "Environment",
    embeddable: true,
    featured: true,
  },
  { id: "DcXcqMgO8Nl", title: "Road-safety awareness session with kids", topic: "Road Safety" },
  { id: "DcEYgx_utcO", title: "Independence Day: awareness and plantation", topic: "Environment" },
  { id: "Db8aFuiOPF7", title: "Planting roots at IMT Rohtak", topic: "Environment" },
  { id: "Dbz74PPuk5w", title: "One month of service, smiles and solidarity", topic: "Community" },
  { id: "DbuQPeCORt9", title: "Sahas in action", topic: "Community" },
  {
    id: "DbiwOHQuIka",
    title: "Road-safety drive: a plant for every seatbelt",
    topic: "Road Safety",
  },
  { id: "DbdUq56uEpU", title: "Picking up trash at a Rohtak park", topic: "Cleanliness" },
  { id: "DbXpRxou0kL", title: "Choose to be a protector", topic: "Environment" },
  {
    id: "DbQIZBvOmVT",
    title: "Kargil Vijay Diwas plantation at Oxygen Stadium",
    topic: "Environment",
  },
  {
    id: "DbIM7dkuh0q",
    title: "Plants make people happy",
    topic: "Environment",
    embeddable: true,
    featured: true,
  },
  { id: "DbFi_YdOdNi", title: "Cleaning our surroundings", topic: "Cleanliness" },
  { id: "DbCidmnuEDx", title: "Small steps, big change", topic: "Environment" },
  { id: "DbAI9IpO_9m", title: "For a greener earth", topic: "Environment" },
  { id: "DbADwnOu8-_", title: "New beginnings in education", topic: "Community" },
  { id: "Da8VfWCO1dl", title: "Where it all began: our first step", topic: "Community" },
];

export const featuredVideos = workVideos.filter((v) => v.featured);
