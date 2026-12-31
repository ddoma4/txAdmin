import type { ComponentProps } from "react"
import { TextArea } from "@heroui/react"
import { cn } from "@/lib/utils"

export type TextareaProps = ComponentProps<"textarea">
export const Textarea = ({ className, ...props }: TextareaProps) => (
  <TextArea variant="secondary" className={cn("min-h-20 w-full", className)} {...props} />
)
