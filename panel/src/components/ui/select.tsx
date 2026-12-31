import type { ReactNode } from "react"
import { Check, ChevronDownIcon } from "@/components/icons"
import { ListBox, Select as HeroSelect, Separator } from "@heroui/react"

type SelectProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: any) => void;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  children: ReactNode;
}

export function Select({ value, defaultValue, onValueChange, disabled, name, required, children }: SelectProps) {
  return (
      <HeroSelect
        //the trigger is the layout element for whoever uses this, so its wrapper takes no space
        className="contents"
        aria-label="Select an option"
        //undefined means uncontrolled, while an empty string is how the pages say that nothing is selected
        value={value === undefined ? undefined : value || null}
        defaultValue={defaultValue}
        onChange={(key) => { if (key !== null) onValueChange?.(String(key)) }}
        isDisabled={disabled}
        isRequired={required}
        name={name}
      >
        {children}
      </HeroSelect>
  )
}

type SelectTriggerProps = { id?: string; className?: string; children: ReactNode }
export const SelectTrigger = ({ id, className, children }: SelectTriggerProps) => (
  <HeroSelect.Trigger id={id} className={className}>
    {children}
    <HeroSelect.Indicator><ChevronDownIcon /></HeroSelect.Indicator>
  </HeroSelect.Trigger>
)

export const SelectValue = ({ placeholder }: { placeholder?: string }) => (
  <HeroSelect.Value>
    {({ isPlaceholder, defaultChildren }) => isPlaceholder ? placeholder : defaultChildren}
  </HeroSelect.Value>
)

export const SelectContent = ({ className, children }: { className?: string; children: ReactNode }) => (
  <HeroSelect.Popover className={className}>
    <ListBox>{children}</ListBox>
  </HeroSelect.Popover>
)

type SelectItemProps = { value: string; className?: string; disabled?: boolean; children: ReactNode }
export const SelectItem = ({ value, className, disabled, children }: SelectItemProps) => (
  <ListBox.Item id={value} textValue={typeof children === "string" ? children : value} className={className} isDisabled={disabled}>
    {children}
    <ListBox.ItemIndicator>{({ isSelected }) => isSelected ? <Check /> : null}</ListBox.ItemIndicator>
  </ListBox.Item>
)

export const SelectSeparator = () => <Separator />
