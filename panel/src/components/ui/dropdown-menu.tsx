import type { ComponentProps, ReactNode } from "react"
import { Dropdown, Header, Pressable, Separator } from "@heroui/react"
import { Check } from "@/components/icons"

export const DropdownMenu = Dropdown

type TriggerProps = { asChild?: boolean; className?: string; disabled?: boolean; children: ReactNode }
export const DropdownMenuTrigger = ({ asChild, disabled, children, ...props }: TriggerProps) => (
  asChild
    ? <Pressable isDisabled={disabled}>{children as ComponentProps<typeof Pressable>["children"]}</Pressable>
    : <Dropdown.Trigger isDisabled={disabled} {...props}>{children}</Dropdown.Trigger>
)

type ContentProps = { className?: string; align?: "start" | "end"; children: ReactNode }
export const DropdownMenuContent = ({ className, align = "end", children }: ContentProps) => (
  <Dropdown.Popover className={className} placement={`bottom ${align}`}>
    <Dropdown.Menu aria-label="Options">{children}</Dropdown.Menu>
  </Dropdown.Popover>
)

type ItemProps = { className?: string; onClick?: () => void; disabled?: boolean; textValue?: string; children: ReactNode }
export const DropdownMenuItem = ({ onClick, disabled, children, ...props }: ItemProps) => (
  <Dropdown.Item onAction={onClick} isDisabled={disabled} textValue={typeof children === "string" ? children : undefined} {...props}>
    {children}
  </Dropdown.Item>
)

type CheckboxItemProps = { checked: boolean; onCheckedChange?: (checked: boolean) => void; className?: string; children: ReactNode }
export const DropdownMenuCheckboxItem = ({ checked, onCheckedChange, children, className }: CheckboxItemProps) => (
  <Dropdown.Section
    aria-label={String(children)}
    selectionMode="multiple"
    selectedKeys={checked ? ["on"] : []}
    onSelectionChange={() => onCheckedChange?.(!checked)}
  >
    <Dropdown.Item id="on" textValue={String(children)} className={className}>
      <Dropdown.ItemIndicator>{({ isSelected }) => isSelected ? <Check /> : null}</Dropdown.ItemIndicator>
      {children}
    </Dropdown.Item>
  </Dropdown.Section>
)

type RadioGroupProps = { value: string; onValueChange?: (value: string) => void; children: ReactNode; "aria-label"?: string }
export const DropdownMenuRadioGroup = ({ value, onValueChange, children, "aria-label": label = "Options" }: RadioGroupProps) => (
  <Dropdown.Section
    aria-label={label}
    selectionMode="single"
    disallowEmptySelection
    selectedKeys={[value]}
    onSelectionChange={(keys) => onValueChange?.(String([...keys][0]))}
  >
    {children}
  </Dropdown.Section>
)
type RadioItemProps = { value: string; className?: string; children: ReactNode }
export const DropdownMenuRadioItem = ({ value, className, children }: RadioItemProps) => (
  <Dropdown.Item id={value} textValue={String(children)} className={className}>
    <Dropdown.ItemIndicator>{({ isSelected }) => isSelected ? <Check /> : null}</Dropdown.ItemIndicator>
    {children}
  </Dropdown.Item>
)

export const DropdownMenuLabel = ({ children }: { children: ReactNode }) => (
  <Dropdown.Section><Header>{children}</Header></Dropdown.Section>
)
export const DropdownMenuSeparator = Separator
