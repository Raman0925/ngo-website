import type { Program } from "~/types";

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
      "Adopt green spots like SAHAS Chowk in IMT and look after them, with 'Maintained by SAHAS' boards.",
      "Get children involved so they grow up caring for the trees they planted.",
    ],
    locations: ["IMT", "Kharak Jatan", "Oxygen Stadium"],
    outcomes: [
      {
        title: "12,700+ saplings planted",
        text: "Planted across our drives with schools, sports clubs and residents.",
      },
      {
        title: "101 saplings in one day",
        text: "Planted with students and staff at the government school in Kharak Jatan, which has pledged to look after them.",
      },
      {
        title: "We go back to care for them",
        text: "In September and October 2026, volunteers returned to IMT to weed, water and protect saplings planted earlier.",
      },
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
        title: "3,000+ patients covered",
        text: "More than 25 free camps have brought check-ups to people who would otherwise put them off.",
      },
      {
        title: "170 workers checked at the labour chowk",
        text: "Daily-wage workers had their blood pressure, sugar and weight checked, with free medicines for those who needed them.",
      },
      {
        title: "127 villagers seen in Morkheri",
        text: "Doctors came to the village, so families got consultations and free medicines without a trip to the city.",
      },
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
      "Clean city roundabouts and chowks, such as SAHAS Chowk in IMT.",
      "Restore sports grounds with clean-up drives so people can use them again.",
      "Talk to residents and shopkeepers about keeping public spaces clean — including a Diwali clean-up 'beyond our homes'.",
    ],
    locations: ["IMT", "City parks"],
    outcomes: [
      {
        title: "50 clean-up drives",
        text: "Volunteers have cleared plastic and rubbish from parks, roundabouts, chowks and a stadium.",
      },
      {
        title: "A public park cleared",
        text: "Volunteers removed plastic waste and overgrown shrubs from a park in the IMT area and asked residents to help keep it clean.",
      },
      {
        title: "SAHAS Chowk kept clean",
        text: "We cleared the waste around this busy IMT junction, trimmed and watered its plants, and we keep going back.",
      },
    ],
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
      "Put up reflector boards at SAHAS Chowk, the IMT roundabout we maintain, so drivers can see it in the dark.",
      "Raise road problems with the authorities so they are fixed for good.",
    ],
    locations: ["IMT Road", "SAHAS Chowk, IMT", "Local schools"],
    outcomes: [
      {
        title: "100+ potholes fixed",
        text: "Our volunteers repair dangerous stretches, including the main IMT road near the stadium, where two-wheelers were most at risk.",
      },
      {
        title: "1,200 students taught road safety",
        text: "Our sessions teach schoolchildren the rules of the road, so safe habits start early.",
      },
      {
        title: "A sapling for every seat belt",
        text: "At our road-safety drive, drivers wearing seat belts were rewarded with a sapling.",
      },
      {
        title: "A roundabout adopted",
        text: "At SAHAS Chowk in IMT we have put up reflector boards, repair the kerb and keep the plants trimmed.",
        link: { label: "See SAHAS Chowk", href: "/programs/safer-roads/sahas-chowk" },
      },
    ],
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
    outcomes: [
      {
        title: "Food and water for birds",
        text: "Volunteers built bird feeders and water bowls and fixed them to trees, for the hot months when water is scarce.",
      },
      {
        title: "Stray animals fed at SAHAS Chowk",
        text: "During our October 2026 drive, volunteers arranged food and water for the strays living around the junction.",
      },
      {
        title: "Care built into our drives",
        text: "We carry food and water for stray animals when we go out to plant and clean.",
      },
    ],
    gallery: ["birdFeeder", "animalFeeding"],
    sdgs: [15],
  },
];

export function getProgram(slug: string): Program | undefined {
  return programs.find((p) => p.slug === slug);
}
