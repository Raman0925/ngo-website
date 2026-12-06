import type { User } from "@supabase/supabase-js";
import { CalendarHeart, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "~/features/auth/use-auth";
import { avatarUrl, displayName, initial } from "~/features/auth/user-display";
import { cn } from "~/lib/cn";
import { ROUTES } from "~/lib/routes";

/**
 * Sign-in state in the header: a "Sign in" link, or the person's Google photo with a small menu
 * (My drives, the staff dashboard for staff, Sign out). Hidden when this build has no Supabase.
 */
export function AccountMenu() {
  const { status, user, role, signOut } = useAuth();

  // Keep the space while we check, so the header doesn't jump.
  if (status === "loading") return <span aria-hidden className="block size-10" />;
  if (status === "unavailable") return null;

  if (status === "signed-out" || !user) {
    return (
      <Link
        to={ROUTES.account}
        className="text-ink hover:bg-muted hover:text-brand flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.95rem] font-semibold transition-colors"
      >
        <UserRound aria-hidden className="size-4" />
        Sign in
      </Link>
    );
  }

  const isStaff = role !== null;
  return <SignedInMenu user={user} isStaff={isStaff} signOut={signOut} />;
}

function SignedInMenu({
  user,
  isStaff,
  signOut,
}: {
  user: User;
  isStaff: boolean;
  signOut: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const name = displayName(user);
  const close = () => setOpen(false);

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      // Put keyboard users back where they were.
      if (wrapperRef.current?.contains(document.activeElement)) buttonRef.current?.focus();
    };
    const onClick = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  // Close when keyboard focus moves out of the menu.
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!wrapperRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
  };

  const itemClass =
    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-medium text-ink transition-colors hover:bg-brand-soft";

  return (
    <div ref={wrapperRef} className="relative" onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen(!open)}
        className="ring-brand flex rounded-full transition-shadow hover:ring-2 focus-visible:ring-2 focus-visible:outline-none"
      >
        <Avatar user={user} />
      </button>

      <div
        id="account-menu"
        hidden={!open}
        className="border-line shadow-lift absolute top-full right-0 z-50 mt-2 w-64 rounded-2xl border bg-white p-2"
      >
        <div className="border-line border-b px-3 pt-1 pb-3">
          <p className="text-ink truncate font-semibold">{name}</p>
          <p className="text-ink-soft truncate text-sm">{user.email}</p>
          {isStaff && <p className="text-brand mt-1 text-xs font-semibold uppercase">Staff</p>}
        </div>
        <ul className="pt-2">
          <li>
            <Link to={ROUTES.account} className={itemClass} onClick={close}>
              <CalendarHeart aria-hidden className="text-brand size-4" />
              My drives
            </Link>
          </li>
          {isStaff && (
            <li>
              <Link to={ROUTES.admin} className={itemClass} onClick={close}>
                <LayoutDashboard aria-hidden className="text-brand size-4" />
                Admin dashboard
              </Link>
            </li>
          )}
          <li>
            <button
              type="button"
              className={itemClass}
              onClick={() => {
                close();
                void signOut();
              }}
            >
              <LogOut aria-hidden className="text-brand size-4" />
              Sign out
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}

/** Google photo, or the first letter of the name if there's no photo or it fails to load. */
export function Avatar({ user, className }: { user: User; className?: string }) {
  const url = avatarUrl(user);
  const [failed, setFailed] = useState(false);
  const base = cn("size-10 shrink-0 rounded-full", className);

  if (!url || failed) {
    return (
      <span
        aria-hidden
        className={cn(base, "bg-brand grid place-items-center font-semibold text-white")}
      >
        {initial(user)}
      </span>
    );
  }
  return (
    <img
      src={url}
      alt=""
      // Google photos can refuse requests that carry a referrer.
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn(base, "object-cover")}
    />
  );
}

/** Account links at the top of the phone menu drawer. */
export function MobileAccountLinks() {
  const { status, user, role, signOut } = useAuth();
  if (status === "loading" || status === "unavailable") return null;

  const isStaff = role !== null;
  const linkClass = "block border-b border-line py-4 font-display text-lg font-semibold";
  if (status === "signed-out" || !user) {
    return (
      <Link to={ROUTES.account} className={linkClass}>
        Sign in
      </Link>
    );
  }
  return (
    <div>
      <div className="border-line flex items-center gap-3 border-b py-4">
        <Avatar user={user} />
        <div className="min-w-0">
          <p className="text-ink truncate font-semibold">{displayName(user)}</p>
          <p className="text-ink-soft truncate text-sm">{user.email}</p>
        </div>
      </div>
      <Link to={ROUTES.account} className={linkClass}>
        My drives
      </Link>
      {isStaff && (
        <Link to={ROUTES.admin} className={linkClass}>
          Admin dashboard
        </Link>
      )}
      <button
        type="button"
        onClick={() => void signOut()}
        className={cn(linkClass, "w-full text-left")}
      >
        Sign out
      </button>
    </div>
  );
}
