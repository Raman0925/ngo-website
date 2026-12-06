import { MessageCircle } from "lucide-react";
import { ExternalLink } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/cn";
import { communityUrl } from "./helpers";

/** Big green "Join the Sahas WhatsApp Community" button. */
export function WhatsAppCommunityButton({ className }: { className?: string }) {
  return (
    <Button asChild variant="whatsapp" size="lg" className={cn("whitespace-normal", className)}>
      <ExternalLink href={communityUrl()}>
        <MessageCircle aria-hidden /> Join the Sahas WhatsApp Community
      </ExternalLink>
    </Button>
  );
}
