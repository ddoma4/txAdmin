import { createContext, useContext, type ComponentProps, type ReactNode } from "react"
import { Drawer } from "@heroui/react"
import { XIcon } from "@/components/icons"
import { cn } from "@/lib/utils"

type SheetProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}
const SheetContext = createContext<Omit<SheetProps, "children">>({});

export const Sheet = ({ children, ...state }: SheetProps) => (
  <SheetContext.Provider value={state}>{children}</SheetContext.Provider>
)

type SheetContentProps = {
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}
export function SheetContent({ side = "right", className, children, "aria-label": label = "Menu" }: SheetContentProps) {
  const { open = false, onOpenChange } = useContext(SheetContext);
  return (
    <Drawer.Backdrop isOpen={open} onOpenChange={onOpenChange} variant="opaque">
      <Drawer.Content placement={side}>
        <Drawer.Dialog aria-label={label} className={cn("p-6", className)}>
          {children}
          <Drawer.CloseTrigger><XIcon /></Drawer.CloseTrigger>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  )
}

export const SheetHeader = ({ className, ...props }: ComponentProps<"div">) => (
  <div className={cn("flex flex-col gap-2", className)} {...props} />
)
export const SheetTitle = ({ className, ...props }: ComponentProps<typeof Drawer.Heading>) => (
  <Drawer.Heading className={cn("text-lg font-semibold", className)} {...props} />
)
