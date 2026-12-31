import type { ComponentProps } from "react"
import { Chip } from "@heroui/react"
import { cn } from "@/lib/utils"

const colors = { default: "accent", secondary: "default", destructive: "danger", outline: "default" } as const;

type BadgeProps = Omit<ComponentProps<typeof Chip>, "variant" | "color"> & { variant?: keyof typeof colors }
export const Badge = ({ variant = "default", className, ...props }: BadgeProps) => (
  <Chip color={colors[variant]} variant={variant === "outline" ? "tertiary" : "primary"} className={cn(variant === "outline" && "border", className)} {...props} />
)
