import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-[14px] text-[15px] font-semibold transition-all duration-200 outline-none disabled:pointer-events-none disabled:opacity-50 select-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-white shadow-sm hover:bg-primary/90 active:scale-[0.98]",
        secondary: "bg-surface-secondary text-textPrimary border border-border hover:bg-border/50 active:scale-[0.98]",
        outline: "border border-border bg-transparent hover:bg-surface-secondary active:scale-[0.98]",
        ghost: "hover:bg-surface-secondary text-textSecondary hover:text-textPrimary active:scale-[0.98]",
        danger: "bg-danger text-white shadow-sm hover:bg-danger/90 active:scale-[0.98]",
        link: "text-info underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[48px] px-5",
        sm: "h-[40px] rounded-[12px] px-4 text-[14px]",
        lg: "h-[56px] rounded-[16px] px-8 text-[16px]",
        icon: "h-[48px] w-[48px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
