import type { Registration } from "~/lib/supabase/database.types";

export interface RegistrationTotals {
  /** Number of sign-ups. */
  registrations: number;
  /** People expected (sum of party sizes). */
  people: number;
  /** People in sign-ups marked as attended. */
  attended: number;
}

export function registrationTotals(registrations: Registration[]): RegistrationTotals {
  return registrations.reduce<RegistrationTotals>(
    (totals, r) => ({
      registrations: totals.registrations + 1,
      people: totals.people + r.party_size,
      attended: totals.attended + (r.attended === true ? r.party_size : 0),
    }),
    { registrations: 0, people: 0, attended: 0 },
  );
}

/** Links for calling or messaging a volunteer (phones are stored as 10 digits). */
export const telLink = (phone: string) => `tel:+91${phone}`;
export const whatsappLink = (phone: string) => `https://wa.me/91${phone}`;

/** "9876543210" → "98765 43210" (easier to read out loud). Other values are left as they are. */
export const formatPhone = (phone: string) =>
  /^\d{10}$/.test(phone) ? `${phone.slice(0, 5)} ${phone.slice(5)}` : phone;

/**
 * Does a registration match what staff typed in the search box? Matches the name
 * (any case) or part of the phone number (spaces and dashes in the search are ignored).
 */
export function matchesSearch(registration: Registration, search: string): boolean {
  const text = search.trim().toLowerCase();
  if (!text) return true;
  if (registration.name.toLowerCase().includes(text)) return true;
  // Only digits, spaces, dashes or + count as a phone search.
  const digits = text.replace(/\D/g, "");
  return /^[\d\s+-]+$/.test(text) && digits !== "" && registration.phone.includes(digits);
}
