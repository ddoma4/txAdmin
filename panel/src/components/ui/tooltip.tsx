import type { ComponentProps, ReactNode } from "react"
import { Focusable, Tooltip as HeroTooltip } from "@heroui/react"

export const Tooltip = ({ children }: { children: ReactNode }) => (
  <HeroTooltip delay={300} closeDelay={0}>{children}</HeroTooltip>
)

type TriggerProps = { asChild?: boolean; className?: string; children: ReactNode }
export const TooltipTrigger = ({ asChild, className, children }: TriggerProps) => (
  asChild
    ? <Focusable>{children as ComponentProps<typeof Focusable>["children"]}</Focusable>
    : <HeroTooltip.Trigger className={className}>{children}</HeroTooltip.Trigger>
)

type ContentProps = { side?: "top" | "bottom" | "left" | "right"; className?: string; children: ReactNode }
export const TooltipContent = ({ side = "top", className, children }: ContentProps) => (
  <HeroTooltip.Content placement={side} className={className}>{children}</HeroTooltip.Content>
)
