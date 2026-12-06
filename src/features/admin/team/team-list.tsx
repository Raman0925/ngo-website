import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import { MemberPhoto } from "~/features/team/member-photo";
import { sortMembers, TEAM_GROUPS } from "~/features/team/members";
import type { TeamMemberRow } from "~/lib/supabase/database.types";
import { mediaUrl } from "~/lib/supabase/media";

interface TeamListProps {
  members: TeamMemberRow[];
  onNew: () => void;
  onEdit: (member: TeamMemberRow) => void;
  onDelete: (member: TeamMemberRow) => void;
}

/** Everyone, grouped and ordered like the public team page, with Edit and Delete. */
export function TeamList({ members, onNew, onEdit, onDelete }: TeamListProps) {
  const sorted = sortMembers(members);
  const groups = TEAM_GROUPS.map((group) => ({
    group,
    people: sorted.filter((m) => m.team_group === group),
  })).filter((g) => g.people.length > 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
          Team
        </h2>
        <Button variant="primary" size="sm" className="h-10" onClick={onNew}>
          <Plus aria-hidden />
          Add a person
        </Button>
      </div>
      <p className="text-ink-soft text-sm">
        People shown here appear on the Our team page. Until at least one is shown, the page keeps
        its original list.
      </p>
      {groups.length === 0 ? (
        <p className="text-ink-soft">No one added yet. Start with “Add a person”.</p>
      ) : (
        groups.map(({ group, people }) => (
          <section key={group} aria-labelledby={`team-group-${slug(group)}`} className="space-y-3">
            <h3 id={`team-group-${slug(group)}`} className="text-lg font-semibold">
              {group} ({people.length})
            </h3>
            <ul className="space-y-3">
              {people.map((member) => (
                <MemberItem key={member.id} member={member} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

const slug = (text: string) => text.toLowerCase().replace(/\s+/g, "-");

interface MemberItemProps {
  member: TeamMemberRow;
  onEdit: (member: TeamMemberRow) => void;
  onDelete: (member: TeamMemberRow) => void;
}

function MemberItem({ member, onEdit, onDelete }: MemberItemProps) {
  const hidden = <span className="sr-only"> {member.name}</span>;
  const photoUrl = member.photo_path ? mediaUrl(member.photo_path) : "";
  return (
    <li className="border-line bg-surface shadow-soft flex flex-wrap items-center gap-4 rounded-2xl border p-4">
      {/* The name is right beside the photo, so the photo needs no alt text of its own. */}
      <MemberPhoto
        name={member.name}
        photoUrl={photoUrl || undefined}
        alt=""
        className="size-12 text-base"
      />
      <div className="min-w-40 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold">{member.name}</h4>
          {!member.published && <Badge tone="neutral">Hidden</Badge>}
        </div>
        <p className="text-ink-soft text-sm">{member.role}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" size="sm" className="h-10" onClick={() => onEdit(member)}>
          <Pencil aria-hidden />
          Edit{hidden}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-danger h-10"
          onClick={() => onDelete(member)}
        >
          <Trash2 aria-hidden />
          Delete{hidden}
        </Button>
      </div>
    </li>
  );
}
