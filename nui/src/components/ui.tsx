import React, { ReactNode } from "react";
import { cn, Label, ListBox, Modal, Select, Spinner } from "@heroui/react";
import { Check, ChevronDown, type LucideIcon, TriangleAlert } from "lucide-react";

export const Icon: React.FC<{ icon: LucideIcon; className?: string }> = ({ icon: Lucide, className }) => <Lucide className={className} />;

export const Loading: React.FC = () => (
  <div className="flex w-full flex-1 items-center justify-center p-6"><Spinner size="lg" /></div>
);

export const EmptyMessage: React.FC<{ children: ReactNode }> = ({ children }) => (
  <div className="flex h-full flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-lg text-muted">
    <Icon icon={TriangleAlert} className="size-8" />
    {children}
  </div>
);

interface DialogProps {
  isOpen: boolean;
  onClose?: () => void;
  className?: string;
  children: ReactNode;
}
export const Dialog: React.FC<DialogProps> = ({ isOpen, onClose, className, children }) => (
  <Modal.Backdrop
    isOpen={isOpen}
    onOpenChange={(open) => { if (!open) onClose?.(); }}
    isDismissable={!!onClose}
    isKeyboardDismissDisabled={!onClose}
    variant="opaque"
  >
    <Modal.Container placement="center">
      <Modal.Dialog className={cn("p-6", className)}>{children}</Modal.Dialog>
    </Modal.Container>
  </Modal.Backdrop>
);

interface OptionSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  hideLabel?: boolean;
  className?: string;
}
export const OptionSelect: React.FC<OptionSelectProps> = ({ label, value, onChange, options, hideLabel, className }) => (
  <Select
    className={cn("flex flex-col gap-2", className)}
    variant="secondary"
    aria-label={hideLabel ? label : undefined}
    value={value}
    onChange={(key) => { if (key !== null) onChange(String(key)); }}
  >
    {!hideLabel && <Label>{label}</Label>}
    <Select.Trigger><Select.Value /><Select.Indicator><ChevronDown /></Select.Indicator></Select.Trigger>
    <Select.Popover>
      <ListBox>
        {options.map((option) => (
          <ListBox.Item key={option.value} id={option.value} textValue={option.label}>
            {option.label}<ListBox.ItemIndicator>{({ isSelected }) => isSelected ? <Check /> : null}</ListBox.ItemIndicator>
          </ListBox.Item>
        ))}
      </ListBox>
    </Select.Popover>
  </Select>
);
