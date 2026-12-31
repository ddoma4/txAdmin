import type { CSSProperties, ReactNode } from "react"
import { Switch as HeroSwitch } from "@heroui/react"

export type SwitchProps = {
  id?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  "aria-label"?: string;
}
export const Switch = ({ id, checked, onCheckedChange, disabled, children, "aria-label": label = "Toggle", ...props }: SwitchProps) => (
  <HeroSwitch
    id={id}
    aria-label={children ? undefined : label}
    isSelected={checked}
    onChange={onCheckedChange}
    isDisabled={disabled}
    {...props}
  >
    <HeroSwitch.Content>
      <HeroSwitch.Control><HeroSwitch.Thumb /></HeroSwitch.Control>
      {children}
    </HeroSwitch.Content>
  </HeroSwitch>
)
