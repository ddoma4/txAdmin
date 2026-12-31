import type { ComponentProps } from "react"
import { Card as HeroCard } from "@heroui/react"
import { cn } from "@/lib/utils"

export const Card = ({ className, ...props }: ComponentProps<typeof HeroCard>) => (
  <HeroCard className={cn("gap-0 p-0", className)} {...props} />
)
export const CardHeader = ({ className, ...props }: ComponentProps<typeof HeroCard.Header>) => (
  <HeroCard.Header className={cn("gap-1.5 p-6", className)} {...props} />
)
export const CardTitle = ({ className, ...props }: ComponentProps<typeof HeroCard.Title>) => (
  <HeroCard.Title className={cn("text-2xl font-semibold leading-none tracking-tight", className)} {...props} />
)
export const CardDescription = HeroCard.Description
export const CardContent = ({ className, ...props }: ComponentProps<typeof HeroCard.Content>) => (
  <HeroCard.Content className={cn("block p-6 pt-0", className)} {...props} />
)
export const CardFooter = ({ className, ...props }: ComponentProps<typeof HeroCard.Footer>) => (
  <HeroCard.Footer className={cn("p-6 pt-0", className)} {...props} />
)
