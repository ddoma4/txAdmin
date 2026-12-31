import type { ComponentProps, ReactNode } from "react"
import { Tabs as HeroTabs } from "@heroui/react"

type TabsProps = Omit<ComponentProps<typeof HeroTabs>, "onSelectionChange" | "selectedKey" | "defaultSelectedKey"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
export const Tabs = ({ value, defaultValue, onValueChange, ...props }: TabsProps) => (
  <HeroTabs
    selectedKey={value}
    defaultSelectedKey={defaultValue}
    onSelectionChange={(key) => onValueChange?.(String(key))}
    {...props}
  />
)

export const TabsList = ({ className, children }: { className?: string; children: ReactNode }) => (
  <HeroTabs.ListContainer>
    <HeroTabs.List aria-label="Sections" className={className}>{children}</HeroTabs.List>
  </HeroTabs.ListContainer>
)

type TabsTriggerProps = { value: string; disabled?: boolean; className?: string; children: ReactNode }
export const TabsTrigger = ({ value, disabled, className, children }: TabsTriggerProps) => (
  <HeroTabs.Tab id={value} isDisabled={disabled} className={className}>
    {children}
    <HeroTabs.Indicator />
  </HeroTabs.Tab>
)

type TabsContentProps = { value: string; className?: string; tabIndex?: number; children: ReactNode }
export const TabsContent = ({ value, className, children }: TabsContentProps) => (
  <HeroTabs.Panel id={value} className={className}>{children}</HeroTabs.Panel>
)
