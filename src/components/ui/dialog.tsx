import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "~/lib/cn";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

interface DialogContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  closeLabel?: string;
  side?: "center" | "right";
}

export function DialogContent({
  className,
  children,
  closeLabel = "Close",
  side = "center",
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="bg-ink/75 fixed inset-0 z-50 backdrop-blur-sm" />
      <DialogPrimitive.Content
        className={cn(
          "bg-surface shadow-lift fixed z-50 focus:outline-none",
          side === "center" &&
            "top-1/2 left-1/2 w-[min(94vw,64rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl",
          side === "right" && "inset-y-0 right-0 flex w-[min(88vw,24rem)] flex-col overflow-y-auto",
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          className="text-ink shadow-soft hover:bg-muted absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full bg-white/90"
          aria-label={closeLabel}
        >
          <X aria-hidden className="size-5" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
