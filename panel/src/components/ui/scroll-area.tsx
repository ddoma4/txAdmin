import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** The ref is the root: virtualized lists look for the scrolling element inside of it. */
export const ScrollArea = ({ className, children, ...props }: ComponentProps<"div">) => (
  <div className={cn("relative flex flex-col overflow-hidden", className)} {...props}>
    <div className="scrollbar min-h-0 w-full flex-1 overflow-y-auto">{children}</div>
  </div>
)
