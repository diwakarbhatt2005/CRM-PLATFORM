import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-white hover:bg-teal active:scale-[0.99] shadow-[0_1px_0_rgba(3,110,114,0.25)]",
        secondary:
          "border border-border bg-background text-foreground hover:bg-muted",
        ghost: "text-foreground hover:bg-muted",
        subtle: "bg-muted text-foreground hover:bg-muted-strong",
        link: "text-foreground underline-offset-4 hover:underline p-0 h-auto",
        danger: "bg-danger text-white hover:opacity-90",
      },
      size: {
        sm: "h-8 rounded-[9px] px-3 text-[13px] [&_svg]:size-3.5",
        md: "h-10 rounded-[11px] px-4 text-sm [&_svg]:size-4",
        lg: "h-11 rounded-[11px] px-5 text-[15px] [&_svg]:size-4",
        icon: "size-10 rounded-[11px] [&_svg]:size-4",
        iconSm: "size-8 rounded-[9px] [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = "Button";

export { buttonVariants };
