import * as React from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

// SSoKCard is an alias for the shadcn Card component
// This allows the review page to use SSoKCard while maintaining compatibility
export const SSoKCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <Card
    ref={ref}
    className={cn(className)}
    {...props}
  />
))
SSoKCard.displayName = "SSoKCard"
