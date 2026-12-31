import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** For `asChild`: gives the props of a component to its only child instead of rendering an element. */
export function slotInto(children: ReactNode, { className, ...props }: Record<string, any>) {
  if (!isValidElement(children)) throw new Error("asChild expects exactly one element");
  const child = children as ReactElement<any>;
  return cloneElement(child, { ...props, ...child.props, className: cn(className, child.props.className) });
}
