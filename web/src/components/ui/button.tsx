import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "premium-button select-none active:scale-[0.96] transition-all",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-premium hover:shadow-premium-hover",
        destructive: "bg-destructive text-destructive-foreground shadow-premium hover:shadow-premium-hover",
        outline: "border-2 border-border bg-white text-foreground hover:bg-secondary hover:border-primary/20",
        secondary: "bg-accent text-accent-foreground hover:opacity-90",
        ghost: "hover:bg-secondary text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        gradient: "bg-gradient-to-br from-primary to-[#818CF8] text-white shadow-premium hover:shadow-premium-hover hover:scale-[1.02]",
      },
      size: {
        default: "h-[56px] px-10 text-[16px]",
        sm: "h-[40px] rounded-[14px] px-4 text-[14px]",
        lg: "h-[64px] rounded-[24px] px-12 text-[18px]",
        icon: "h-[56px] w-[56px]",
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
