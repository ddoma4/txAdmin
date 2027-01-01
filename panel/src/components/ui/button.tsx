import * as React from "react"
import { buttonVariants as heroButton } from "@heroui/react"
import { cn } from "@/lib/utils"
import { slotInto } from "./slot"

type HeroVariant = NonNullable<Parameters<typeof heroButton>[0]>["variant"];


//The status colors that HeroUI has no button for are made by changing the tokens of its variants
const variants = {
  default: ["primary", ""],
  muted: ["tertiary", ""],
  secondary: ["tertiary", ""],
  link: ["ghost", "[--button-fg:var(--accent)] hover:underline"],
  destructive: ["danger", "[--button-bg:color-mix(in_oklab,var(--danger)_92%,black)]"],
  warning: ["primary", "[--button-bg:var(--warning)] [--button-bg-hover:var(--warning-hover)] [--button-fg:var(--warning-foreground)]"],
  success: ["primary", "[--button-bg:var(--success)] [--button-bg-hover:var(--success-hover)] [--button-fg:var(--success-foreground)]"],
  info: ["primary", "[--button-bg:var(--info)] [--button-bg-hover:var(--info-hover)] [--button-fg:var(--info-foreground)]"],
  ghost: ["ghost", ""],
  "ghost-destructive": ["ghost", "[--button-fg:var(--danger-soft-foreground)]"],
  "ghost-warning": ["ghost", "[--button-fg:var(--warning)]"],
  "ghost-success": ["ghost", "[--button-fg:var(--success)]"],
  "ghost-info": ["ghost", "[--button-fg:var(--info)]"],
  "ghost-secondary": ["ghost", ""],
  "ghost-muted": ["ghost", "[--button-fg:var(--muted)]"],
  outline: ["outline", ""],
  "outline-destructive": ["outline", "[--button-fg:var(--danger-soft-foreground)] border-danger"],
  "outline-warning": ["outline", "[--button-fg:var(--warning)] border-warning"],
  "outline-success": ["outline", "[--button-fg:var(--success)] border-success"],
  "outline-info": ["outline", "[--button-fg:var(--info)] border-info"],
  "outline-secondary": ["outline", ""],
  "outline-muted": ["outline", "[--button-fg:var(--muted)]"],
} as const satisfies Record<string, readonly [HeroVariant, string]>;

const sizes = {
  default: "",
  inline: "h-5 md:h-5 px-1.5 gap-1 text-xs rounded-md",
  xs: "h-7 md:h-7 px-2 rounded-lg",
  sm: "h-9 md:h-8 px-3",
  lg: "h-11 md:h-10 px-8",
  icon: "h-10 w-10 md:h-9 md:w-9 px-0",
} as const;

type VariantOptions = {
  variant?: keyof typeof variants | null;
  size?: keyof typeof sizes | null;
}

export const buttonVariants = ({ variant, size, className }: VariantOptions & { className?: string } = {}) => {
  const [hero, tokens] = variants[variant ?? "default"];
  return cn(heroButton({ variant: hero }), "w-auto shrink-0", tokens, sizes[size ?? "default"], className);
}

export interface ButtonProps extends React.ComponentProps<"button">, VariantOptions {
  asChild?: boolean
}

//NOTE: a native button with the HeroUI styles, as forms here depend on native submit, title and click events
export function Button({ className, variant, size, asChild, children, ...props }: ButtonProps) {
  const classes = buttonVariants({ variant, size, className });
  if (asChild) return slotInto(children, { ...props, className: classes });
  return <button className={classes} {...props}>{children}</button>
}
