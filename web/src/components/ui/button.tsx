import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "ios-button select-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-ios hover:opacity-90",
        destructive: "bg-destructive text-destructive-foreground shadow-ios hover:opacity-90",
        outline: "border-[1.5px] border-border bg-white text-foreground hover:bg-secondary",
        secondary: "bg-muted text-secondary-foreground hover:bg-[#D1D1D6]",
        ghost: "hover:bg-muted text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[48px] px-6 text-[16px]",
        sm: "h-[36px] rounded-[12px] px-3 text-[14px]",
        lg: "h-[56px] rounded-[20px] px-8 text-[18px]",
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
