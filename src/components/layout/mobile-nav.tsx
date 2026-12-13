import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { mainNav, site } from "~/content/site";
import { ROUTES } from "~/lib/routes";
import { MobileAccountLinks } from "./account-menu";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu aria-hidden className="size-6!" />
        </Button>
      </DialogTrigger>
      <DialogContent side="right" closeLabel="Close menu" className="p-6 pt-16">
        <DialogTitle className="sr-only">Menu</DialogTitle>
        <DialogDescription className="sr-only">Site navigation</DialogDescription>
        <MobileAccountLinks />
        <nav aria-label="Mobile">
          <Accordion type="single" collapsible>
            {mainNav.map((group) => (
              <AccordionItem key={group.label} value={group.label}>
                <AccordionTrigger className="font-display py-4 text-lg">
                  {group.label}
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <ul className="space-y-1">
                    {group.children.map((link) => (
                      <li key={link.href}>
                        <Link
                          to={link.href}
                          className="text-ink hover:bg-muted block rounded-lg px-3 py-2.5 font-medium"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <Link
            to={ROUTES.contact}
            className="border-line font-display block border-b py-4 text-lg font-semibold"
          >
            Contact
          </Link>
        </nav>
        <div className="mt-8 space-y-3">
          <Button asChild className="w-full" size="lg">
            <Link to={ROUTES.donate}>Donate now</Link>
          </Button>
          <Button asChild variant="secondary" className="w-full" size="lg">
            <Link to={ROUTES.volunteer}>Volunteer</Link>
          </Button>
          <p className="text-ink-soft pt-2 text-center text-sm">
            Call us:{" "}
            <a href={site.contact.phoneHref} className="text-brand font-semibold">
              {site.contact.phone}
            </a>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
