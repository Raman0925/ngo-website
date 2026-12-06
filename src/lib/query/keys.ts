/** Every cache key, grouped by table. Invalidating `x.all` refreshes every list of x. */
export const queryKeys = {
  drives: {
    all: ["drives"] as const,
    public: () => [...queryKeys.drives.all, "public"] as const,
    admin: () => [...queryKeys.drives.all, "admin"] as const,
    allSpotsTaken: () => [...queryKeys.drives.all, "spots-taken"] as const,
    spotsTaken: (driveIds: string[]) => [...queryKeys.drives.allSpotsTaken(), driveIds] as const,
  },
  registrations: {
    all: ["registrations"] as const,
    forDrive: (driveId: string) => [...queryKeys.registrations.all, "drive", driveId] as const,
    mine: (userId: string) => [...queryKeys.registrations.all, "mine", userId] as const,
  },
  announcements: {
    all: ["announcements"] as const,
    live: () => [...queryKeys.announcements.all, "live"] as const,
    admin: () => [...queryKeys.announcements.all, "admin"] as const,
  },
  jobs: {
    all: ["jobs"] as const,
    published: () => [...queryKeys.jobs.all, "published"] as const,
    admin: () => [...queryKeys.jobs.all, "admin"] as const,
  },
  team: {
    all: ["team"] as const,
    published: () => [...queryKeys.team.all, "published"] as const,
    admin: () => [...queryKeys.team.all, "admin"] as const,
  },
  gallery: {
    all: ["gallery"] as const,
    published: () => [...queryKeys.gallery.all, "published"] as const,
    admin: () => [...queryKeys.gallery.all, "admin"] as const,
  },
  staff: {
    all: ["staff"] as const,
  },
};
