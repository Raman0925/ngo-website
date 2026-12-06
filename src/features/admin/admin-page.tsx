import { AccessGate } from "./access-gate";
import { Dashboard } from "./dashboard";

/** /admin: staff sign-in, then the drives dashboard. Everything loads in the browser. */
export function AdminPage() {
  return (
    <section className="container-page py-10 sm:py-14">
      <p className="text-accent text-sm font-bold tracking-[0.14em] uppercase">Staff</p>
      <h1 className="mt-2 mb-8 text-(length:--text-h2) font-semibold">Drives dashboard</h1>
      <AccessGate>{(session) => <Dashboard session={session} />}</AccessGate>
    </section>
  );
}
