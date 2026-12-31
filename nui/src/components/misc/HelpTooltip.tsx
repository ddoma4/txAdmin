import React from "react";
import { cn } from "@heroui/react";
import { useTooltip } from "../../provider/TooltipProvider";

/** The description of the selected option, under the menu */
export const HelpTooltip: React.FC = () => {
  const { tooltipText, tooltipOpen } = useTooltip();
  return (
    <div
      role="status"
      className={cn(
        "tx-panel pointer-events-none absolute inset-x-0 top-full mt-2 rounded-2xl px-4 py-3 text-sm text-muted transition-opacity duration-500",
        tooltipOpen ? "opacity-100" : "opacity-0"
      )}
    >
      {tooltipText}
    </div>
  );
};
