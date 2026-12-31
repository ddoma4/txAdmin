import type { ComponentProps } from "react"
import { Input as HeroInput } from "@heroui/react"
import { cn } from "@/lib/utils"

export type InputProps = ComponentProps<"input">
export const Input = ({ className, ...props }: InputProps) => (
  <HeroInput variant="secondary" className={cn("h-10 w-full", className)} {...props} />
)
