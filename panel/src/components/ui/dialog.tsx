import { createContext, useContext, type ComponentProps, type ReactNode } from "react"
import { Modal } from "@heroui/react"
import { XIcon } from "@/components/icons"
import { cn } from "@/lib/utils"

type DialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}
const DialogContext = createContext<Omit<DialogProps, "children">>({});

export const Dialog = ({ children, ...state }: DialogProps) => (
  <DialogContext.Provider value={state}>{children}</DialogContext.Provider>
)

type DialogContentProps = { className?: string; children: ReactNode; tabIndex?: number }
export function DialogContent({ className, children }: DialogContentProps) {
  const { open = false, onOpenChange } = useContext(DialogContext);
  return (
    <Modal.Backdrop isOpen={open} onOpenChange={onOpenChange} variant="opaque">
      <Modal.Container placement="center" scroll="outside">
        <Modal.Dialog className={cn("grid w-full max-w-lg gap-4 p-6", className)}>
          {children}
          <Modal.CloseTrigger><XIcon /></Modal.CloseTrigger>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  )
}

export const DialogHeader = ({ className, ...props }: ComponentProps<"div">) => (
  <div className={cn("flex flex-col gap-1.5 pr-8 text-left", className)} {...props} />
)
export const DialogFooter = ({ className, ...props }: ComponentProps<"div">) => (
  <div className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />
)
export const DialogTitle = ({ className, ...props }: ComponentProps<typeof Modal.Heading>) => (
  <Modal.Heading className={cn("text-lg font-medium leading-none attempt-word-wrap", className)} {...props} />
)
export const DialogDescription = ({ className, ...props }: ComponentProps<"div">) => (
  <div className={cn("text-sm text-muted", className)} {...props} />
)
