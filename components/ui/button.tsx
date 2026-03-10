"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-emerald-500 text-emerald-950 hover:bg-emerald-400 shadow-sm",
        secondary:
          "bg-zinc-800 text-zinc-100 hover:bg-zinc-700",
        outline:
          "border border-zinc-600/80 bg-transparent hover:bg-zinc-800/50 hover:border-zinc-500",
        ghost: "hover:bg-zinc-800/50",
        link: "text-emerald-400 underline-offset-4 hover:text-emerald-300 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 rounded-lg px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const computedClassName = cn(buttonVariants({ variant, size, className }));

    if (asChild && React.Children.count(props.children) === 1) {
      const child = React.Children.only(props.children);
      if (React.isValidElement(child)) {
        return React.cloneElement(child as React.ReactElement<{ className?: string; ref?: React.Ref<unknown> }>, {
          className: cn(computedClassName, (child as React.ReactElement<{ className?: string }>).props?.className),
          ref: (node: HTMLElement | null) => {
            if (typeof ref === "function") ref(node as HTMLButtonElement);
            else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node as HTMLButtonElement | null;
            const childRef = (child as React.ReactElement<{ ref?: React.Ref<unknown> }>).props?.ref;
            if (typeof childRef === "function") childRef(node);
            else if (childRef && typeof childRef === "object") (childRef as React.MutableRefObject<unknown>).current = node;
          },
        });
      }
    }

    return (
      <button
        className={computedClassName}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
