import type { Registration } from "~/lib/supabase/database.types";

export interface RegistrationTotals {
  registrations: number;
  people: number;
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

export const telLink = (phone: string) => `tel:+91${phone}`;
export const whatsappLink = (phone: string) => `https://wa.me/91${phone}`;

export const formatPhone = (phone: string) =>
  /^\d{10}$/.test(phone) ? `${phone.slice(0, 5)} ${phone.slice(5)}` : phone;

export function matchesSearch(registration: Registration, search: string): boolean {
  const text = search.trim().toLowerCase();
  if (!text) return true;
  if (registration.name.toLowerCase().includes(text)) return true;
  const digits = text.replace(/\D/g, "");
  return /^[\d\s+-]+$/.test(text) && digits !== "" && registration.phone.includes(digits);
}
