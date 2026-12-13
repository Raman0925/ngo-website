import { ChevronDown, Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Button } from "~/components/ui/button";
import { mainNav } from "~/content/site";
import { cn } from "~/lib/cn";
import { ROUTES } from "~/lib/routes";
import { AccountMenu } from "./account-menu";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export function Header() {
  const [open, setOpen] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => setOpen(null), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <header
      className={cn(
        "bg-bg/90 sticky top-0 z-40 border-b backdrop-blur-md transition-shadow",
        scrolled ? "border-line shadow-soft" : "border-transparent",
      )}
    >
      <div className="container-page flex h-18 items-center justify-between gap-4">
        <Logo />

        <nav ref={navRef} aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((group) => {
              const isOpen = open === group.label;
              const panelId = `menu-${group.label.toLowerCase().replace(/\s+/g, "-")}`;
              return (
                <li
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => setOpen(group.label)}
                  onMouseLeave={() => setOpen(null)}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : group.label)}
                    className="text-ink hover:bg-muted hover:text-brand flex items-center gap-1 rounded-full px-4 py-2 text-[0.95rem] font-semibold transition-colors"
                  >
                    {group.label}
                    <ChevronDown
                      aria-hidden
                      className={cn("size-4 transition-transform", isOpen && "rotate-180")}
                    />
                  </button>
                  <div
                    id={panelId}
                    hidden={!isOpen}
                    className="absolute top-full left-1/2 w-[30rem] -translate-x-1/2 pt-3"
                  >
                    <ul className="border-line shadow-lift grid grid-cols-2 gap-1 rounded-2xl border bg-white p-3">
                      {group.children.map((link) => (
                        <li key={link.href}>
                          <NavLink
                            to={link.href}
                            end
                            className={({ isActive }) =>
                              cn(
                                "hover:bg-brand-soft block rounded-xl p-3 transition-colors",
                                isActive && "bg-brand-soft",
                              )
                            }
                          >
                            <span className="text-ink block font-semibold">{link.label}</span>
                            {link.description && (
                              <span className="text-ink-soft mt-0.5 block text-sm leading-snug">
                                {link.description}
                              </span>
                            )}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
            <li>
              <NavLink
                to={ROUTES.contact}
                className="text-ink hover:bg-muted hover:text-brand rounded-full px-4 py-2 text-[0.95rem] font-semibold transition-colors"
              >
                Contact
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <AccountMenu />
          </div>
          <Button asChild size="md" className="max-sm:h-10 max-sm:px-4">
            <Link to={ROUTES.donate}>
              <Heart aria-hidden className="fill-current" />
              Donate
            </Link>
          </Button>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
