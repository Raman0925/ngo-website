import { site } from "~/content/site";

/**
 * Forms have no backend. Instead, every form builds a pre-filled message and
 * sends it via WhatsApp (wa.me deep link) or email (mailto:).
 */

export type MessageFields = Record<string, string | undefined>;

/** Turn a subject + labelled fields into a readable plain-text message. */
export function formatMessage(subject: string, fields: MessageFields): string {
  const lines = Object.entries(fields)
    .filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()))
    .map(([label, value]) => `${label}: ${value.trim()}`);
  return [`*${subject}*`, "", ...lines, "", `— sent from ${site.url.replace(/^https?:\/\//, "")}`].join("\n");
}

export function whatsappUrl(text: string, number: string = site.contact.whatsapp): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** WhatsApp link asking how to help at a project site. */
export function projectVolunteerUrl(projectName: string): string {
  return whatsappUrl(
    formatMessage(`I'd like to help at the ${projectName} project`, {
      Project: projectName,
      "I can help with": "Planting / watering / spreading the word",
      Name: "____",
    }),
  );
}

export function mailtoUrl(subject: string, body: string, to: string = site.contact.email): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\*/g, ""))}`;
}
