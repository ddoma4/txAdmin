import type { ComponentProps, ReactNode } from "react"
import { Popover as HeroPopover, Pressable } from "@heroui/react"

type PopoverProps = { open?: boolean; onOpenChange?: (open: boolean) => void; children: ReactNode }
export const Popover = ({ open, onOpenChange, children }: PopoverProps) => (
  <HeroPopover isOpen={open} onOpenChange={onOpenChange}>{children}</HeroPopover>
)

type TriggerProps = { asChild: true; children: ReactNode }
export const PopoverTrigger = ({ children }: TriggerProps) => (
  <Pressable>{children as ComponentProps<typeof Pressable>["children"]}</Pressable>
)

type ContentProps = { className?: string; align?: "start" | "end"; children: ReactNode; "aria-label"?: string }
export const PopoverContent = ({ className, align, children, "aria-label": label = "Options" }: ContentProps) => (
  <HeroPopover.Content placement={align ? `bottom ${align}` : "bottom"} className={className}>
    <HeroPopover.Dialog aria-label={label}>{children}</HeroPopover.Dialog>
  </HeroPopover.Content>
)
