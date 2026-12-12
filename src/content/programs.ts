import type { CauseArea, Program, Stat } from "~/types";
import { pressClippings } from "./press";
import { workVideos } from "./videos";

/** Live counts of newspaper reports and field videos for a cause. */
function coverage(cause: CauseArea): Stat[] {
  const press = pressClippings.filter((c) => c.topic === cause).length;
  const videos = workVideos.filter((v) => v.topic === cause).length;
  return [
    ...(press
      ? [{ value: press, label: press === 1 ? "newspaper report" : "newspaper reports" }]
      : []),
    ...(videos
      ? [{ value: videos, label: videos === 1 ? "video from the field" : "videos from the field" }]
      : []),
  ];
}

/**
 * Sahas' five areas of work. Everything here describes work Sahas has actually done
 * (see the press clippings in press.ts and the reels in videos.ts). Outcome numbers
 * come only from published newspaper reports — update them as the work grows.
 *
 * `cause` also links each program to the matching press clippings and videos.
 */
export const programs: Program[] = [
  {
    slug: "green-drives",
    title: "Green Drives: Plantation & Sapling Care",
    cause: "Environment",
    summary:
      "Plantation drives with schools, sports grounds and residents — and, just as important, coming back every few weeks to weed, water and protect every sapling we plant.",
    image: "fieldPlanting",
    problem:
      "Summers are getting hotter, and our roadsides, school campuses and industrial areas have little shade. Saplings planted at one-day events often die within months because nobody returns to look after them.",
    approach: [
      "Plant native saplings with schools, sports clubs and residents — 101 saplings at the government school in Kharak Jatan in a single drive.",
      "Mark national days with plantations, such as Kargil Vijay Diwas at Oxygen Stadium and Independence Day.",
      "Return regularly to weed, add manure, water and protect the saplings we planted earlier.",
      "Adopt green spots like Sahas Chowk in IMT and look after them, with 'Maintained by Sahas' boards.",
      "Get children involved so they grow up caring for the trees they planted.",
    ],
    locations: ["IMT", "Kharak Jatan", "Oxygen Stadium"],
    outcomes: [
      { value: 12_700, suffix: "+", compact: true, label: "saplings planted" },
      { value: 101, label: "saplings planted at one school in a single drive" },
      ...coverage("Environment"),
    ],
    gallery: ["fieldTeam", "childrenPlanting", "fieldWatering", "saplingCare"],
    sdgs: [11, 13, 15],
  },
  {
    slug: "free-health-camps",
    title: "Free Health Camps",
    cause: "Health",
    summary:
      "Free check-ups, doctor consultations and medicines for daily-wage workers and villagers who rarely get time off to see a doctor.",
    image: "healthCampCrowd",
    problem:
      "Daily-wage workers waiting at labour chowks and families in nearby villages often put off check-ups, because a trip to a doctor can mean losing a day's wages. Conditions like high blood pressure and diabetes go unnoticed until they become serious.",
    approach: [
      "Bring volunteer doctors to where people already are — the labour chowk on Suncity Road and villages like Morkheri.",
      "Check blood pressure, blood sugar and weight, and give doctor consultations on the spot.",
      "Hand out medicines free of cost to those who need them.",
      "Run youth awareness sessions on staying away from drugs.",
    ],
    locations: ["Suncity Road", "Morkheri"],
    outcomes: [
      {
        value: 3_000,
        suffix: "+",
        compact: true,
        label: "patients covered across 25+ free health camps",
      },
      { value: 297, label: "people given free check-ups at two camps" },
      { value: 170, label: "daily-wage workers checked at the labour chowk" },
      ...coverage("Health").slice(0, 1),
    ],
    gallery: ["healthCampDoctors", "healthCampCrowd"],
    sdgs: [3, 10],
  },
  {
    slug: "clean-city-drives",
    title: "Clean City Drives",
    cause: "Cleanliness",
    summary:
      "Clean-ups of parks, roundabouts, stadiums and chowks across the city — and asking residents to help keep them clean.",
    image: "stadiumCleanup",
    problem:
      "Plastic and rubbish pile up in public parks, around roundabouts and on sports grounds. Once a place looks neglected, more people dump waste there.",
    approach: [
      "Clear plastic waste and overgrown shrubs from public parks and grounds.",
      "Clean city roundabouts and chowks, such as Sahas Chowk in IMT.",
      "Restore sports grounds with clean-up drives so people can use them again.",
      "Talk to residents and shopkeepers about keeping public spaces clean — including a Diwali clean-up 'beyond our homes'.",
    ],
    locations: ["IMT", "City parks"],
    outcomes: coverage("Cleanliness"),
    gallery: ["stadiumCleanup", "cleanupBanner", "cleanupFamily", "litteredSteps"],
    sdgs: [6, 11],
  },
  {
    slug: "safer-roads",
    title: "Safer Roads",
    cause: "Road Safety",
    summary:
      "Filling dangerous potholes, running seat-belt and helmet drives, and teaching schoolchildren the rules of the road.",
    image: "potholeTeam",
    problem:
      "Potholes on busy roads like the main IMT road cause accidents, especially for two-wheelers at night. Many young riders and drivers still skip helmets and seat belts.",
    approach: [
      "Fill dangerous potholes on the main IMT road near the stadium.",
      "Run road-safety drives that reward drivers who wear seat belts — with a sapling.",
      "Hold road-safety sessions for schoolchildren.",
      "Raise road problems with the authorities so they are fixed for good.",
    ],
    locations: ["IMT Road", "Local schools"],
    outcomes: coverage("Road Safety"),
    gallery: ["potholeTeam", "roadSafetyDrive", "roadSafetyKids", "roadSafetyGroup"],
    sdgs: [3, 11],
  },
  {
    slug: "animal-and-bird-care",
    title: "Care for Animals & Birds",
    cause: "Animal Care",
    summary:
      "Bird feeders, water points and food for stray animals — especially through Haryana's hot summers.",
    image: "birdFeeder",
    problem:
      "In summer, stray animals and birds struggle to find water and food on city streets and in industrial areas.",
    approach: [
      "Build and put up bird feeders and water bowls on trees.",
      "Arrange water and food for stray animals during our drives.",
      "Encourage residents to keep a bowl of water outside their homes and shops.",
    ],
    locations: ["IMT"],
    outcomes: coverage("Animal Care"),
    gallery: ["birdFeeder", "animalFeeding"],
    sdgs: [15],
  },
];

export function getProgram(slug: string): Program | undefined {
  return programs.find((p) => p.slug === slug);
}
