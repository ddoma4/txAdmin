import type { ComponentProps, ReactNode } from "react"
import { Dropdown, Pressable } from "@heroui/react"

type DropDownSelectProps = { onValueChange: (value: string) => void; children: ReactNode }

/** A list of actions that open from any button. Give the trigger first, then the content. */
export const DropDownSelect = Dropdown

export const DropDownSelectTrigger = ({ disabled, children }: { disabled?: boolean; children: ReactNode }) => (
  <Pressable isDisabled={disabled}>{children as ComponentProps<typeof Pressable>["children"]}</Pressable>
)

export const DropDownSelectContent = ({ className, onValueChange, children }: DropDownSelectProps & { className?: string }) => (
  <Dropdown.Popover className={className} placement="bottom end">
    <Dropdown.Menu aria-label="Options" onAction={(key) => onValueChange(String(key))}>{children}</Dropdown.Menu>
  </Dropdown.Popover>
)

export const DropDownSelectItem = ({ value, className, children }: { value: string; className?: string; children: ReactNode }) => (
  <Dropdown.Item id={value} className={className}>{children}</Dropdown.Item>
)
