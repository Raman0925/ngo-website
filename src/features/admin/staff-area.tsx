import { LogOut } from "lucide-react";
import { useState, type ComponentType } from "react";
import { useSearchParams } from "react-router";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import type { StaffSession } from "./access-gate";
import { AnnouncementsAdmin } from "./announcements/announcements-admin";
import { Dashboard } from "./dashboard";
import { GalleryAdmin } from "./gallery/gallery-admin";
import { JobsAdmin } from "./jobs/jobs-admin";
import { StaffAdmin } from "./staff/staff-admin";
import { TeamAdmin } from "./team/team-admin";

interface Section {
  id: string;
  label: string;
  Component: ComponentType<{ session: StaffSession }>;
  adminOnly?: boolean;
}

/** Everything staff can manage. Coordinators see all but Staff, which is for admins. */
const SECTIONS: Section[] = [
  { id: "drives", label: "Drives", Component: Dashboard },
  { id: "announcements", label: "Announcements", Component: AnnouncementsAdmin },
  { id: "jobs", label: "Jobs", Component: JobsAdmin },
  { id: "team", label: "Team", Component: TeamAdmin },
  { id: "gallery", label: "Gallery", Component: GalleryAdmin },
  { id: "staff", label: "Staff", Component: StaffAdmin, adminOnly: true },
];

/** The signed-in staff area: who you are, then one tab per thing you can manage. */
export function StaffArea({ session }: { session: StaffSession }) {
  const sections = SECTIONS.filter((s) => !s.adminOnly || session.role === "admin");
  // The open tab lives in the URL (?section=jobs), so a refresh or a shared link keeps it.
  const [params, setParams] = useSearchParams();
  const requested = params.get("section");
  const current = sections.some((s) => s.id === requested) ? requested! : "drives";

  // Tabs load when first opened, then stay mounted, so switching away doesn't throw
  // away a half-filled form or a save that is still running.
  const [opened, setOpened] = useState(() => new Set([current]));
  if (!opened.has(current)) setOpened(new Set(opened).add(current));

  const open = (id: string) =>
    setParams(id === "drives" ? {} : { section: id }, { replace: true, preventScrollReset: true });

  return (
    <div className="space-y-6">
      <div className="bg-muted/70 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm">
        <p>
          Signed in as <strong>{session.email}</strong> (
          {session.role === "admin" ? "Admin" : "Coordinator"})
        </p>
        <Button variant="ghost" size="sm" onClick={() => void session.signOut()}>
          <LogOut aria-hidden />
          Sign out
        </Button>
      </div>

      <Tabs value={current} onValueChange={open}>
        <TabsList aria-label="What to manage">
          {sections.map((s) => (
            <TabsTrigger key={s.id} value={s.id}>
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {sections.map(({ id, Component }) => (
          <TabsContent key={id} value={id} forceMount hidden={current !== id} className="pt-6">
            {opened.has(id) && <Component session={session} />}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
