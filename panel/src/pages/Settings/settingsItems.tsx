import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";


function LabelRequired() {
    return (
        <span className="text-xs font-normal text-destructive-inline">Required</span>
    )
}
function LabelOptional() {
    return (
        <span className="text-xs font-normal text-muted">Optional</span>
    )
}
function LabelNew() {
    return (
        <span className='rounded-md bg-accent px-1.5 text-xs text-accent-foreground w-fit'>
            New
        </span>
    )
}

/**
 * An optional description line with conditional rendering
 */
export function SettingItemWarningLine({ visible, children, className }: SettingItemWarningLineProps) {
    if (!visible) return null;
    return (
        <div className={cn("text-sm text-warning-inline", className)}>
            {children}
        </div>
    );
}

type SettingItemWarningLineProps = {
    visible: boolean;
    children: React.ReactNode;
    className?: string;
}


/**
 * A description for a setting item.
 */
export function SettingItemDesc({ children, className }: SettingItemDescProps) {
    return (
        <div className={cn("text-sm text-muted", className)}>
            {children}
        </div>
    );
}

type SettingItemDescProps = {
    children: React.ReactNode;
    className?: string;
}


/**
 * A setting item.
 */
export function SettingItem({
    label,
    htmlFor,
    required: isRequired,
    showOptional,
    showNew,
    showIf,
    children
}: SettingItemProps) {
    if (showIf !== undefined && !showIf) return null;
    return (
        <div className='max-w-4xl space-y-2 sm:grid sm:grid-cols-8 sm:gap-4 sm:space-y-0 sm:items-start group/cfgCardItem'>
            <div className="sm:col-span-2">
                <Label className="flex flex-col gap-1 text-sm font-medium" htmlFor={htmlFor}>
                    {label}
                    {showNew && <LabelNew />}
                    {isRequired && <LabelRequired />}
                    {showOptional && <LabelOptional />}
                </Label>
            </div>
            <div className="sm:col-span-6 flex flex-col items-start gap-2 *:max-w-full">
                {children}
            </div>
        </div>
    )
}

type SettingItemProps = {
    label: string;
    htmlFor?: string;
    required?: boolean;
    showOptional?: boolean;
    showNew?: boolean;
    showIf?: boolean;
    children: React.ReactNode;
}


/**
 * A divider for advanced options.
 */
export function AdvancedDivider() {
    return (
        <div className="relative">
            <div className="absolute inset-0 flex items-center">
                <hr className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs">
                <span className="bg-background px-2 text-muted">
                    Advanced Options
                </span>
            </div>
        </div>
    )
}
