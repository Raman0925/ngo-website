import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "~/lib/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-accent text-white shadow-soft hover:-translate-y-0.5 hover:bg-accent-dark hover:shadow-lift",
        brand: "bg-brand text-white shadow-soft hover:-translate-y-0.5 hover:bg-brand-dark",
        secondary: "border-2 border-brand bg-transparent text-brand hover:bg-brand hover:text-white",
        light: "bg-white text-brand shadow-soft hover:bg-brand-soft",
        outlineLight: "border-2 border-white/80 bg-transparent text-white hover:bg-white hover:text-brand",
        ghost: "text-ink hover:bg-muted",
        whatsapp: "bg-[#0e6e3a] text-white shadow-soft hover:-translate-y-0.5 hover:bg-[#0a5a2f]",
        link: "rounded-none text-brand underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-[0.95rem]",
        lg: "h-13 px-8 text-base",
        icon: "size-11",
      },
    },
    compoundVariants: [{ variant: "link", class: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render as the child element (e.g. a Link) while keeping button styles. */
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
