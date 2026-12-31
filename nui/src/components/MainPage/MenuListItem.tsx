import React, { memo, useEffect, useRef, useState } from "react";
import { cn } from "@heroui/react";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "../ui";
import { useKeyboardNavigation } from "../../hooks/useKeyboardNavigation";
import { fetchNui } from "../../utils/fetchNui";
import { useTranslate } from "react-polyglot";
import {
  ResolvablePermission,
  usePermissionsValue,
} from "../../state/permissions.state";
import { userHasPerm } from "../../utils/miscUtils";
import { useSnackbar } from "@nui/src/provider/SnackbarProvider";
import { useTooltip } from "../../provider/TooltipProvider";

const itemClasses = (selected: boolean, isUserAllowed: boolean) => cn(
  "flex h-10 items-center gap-3 rounded-lg px-3 text-sm",
  selected && "bg-accent text-accent-foreground",
  !isUserAllowed && "opacity-40"
);

export interface MenuListItemProps {
  title: string;
  label: string;
  requiredPermission?: ResolvablePermission;
  icon: IconDefinition;
  selected: boolean;
  onSelect: () => void;
}


export const MenuListItem: React.FC<MenuListItemProps> = memo(
  ({ title, label, requiredPermission, icon, selected, onSelect }) => {

    const t = useTranslate();
    const divRef = useRef<HTMLDivElement | null>(null);
    const userPerms = usePermissionsValue();
    const isUserAllowed = requiredPermission
      ? userHasPerm(requiredPermission, userPerms)
      : true;
    const { enqueueSnackbar } = useSnackbar();
    const { setTooltipText } = useTooltip();

    const handleEnter = (): void => {
      if (!selected) return;

      if (!isUserAllowed) {
        enqueueSnackbar(t("nui_menu.misc.no_perms"), { variant: "error" });
        return;
      }

      fetchNui("playSound", "enter");
      onSelect();
    };

    useEffect(() => {
      if (selected && divRef) {
        divRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "start",
        });
      }
    }, [selected]);

    useEffect(() => {
      if (selected) {
        setTooltipText(label);
      }
    }, [selected]);

    useKeyboardNavigation({
      onEnterDown: handleEnter,
      disableOnFocused: true,
    });

    return (
      <div ref={divRef} role="menuitem" aria-current={selected} className={itemClasses(selected, isUserAllowed)}>
        <Icon icon={icon} className="w-5" />
        {title}
      </div>
    );
  }
);

interface MenuListItemMultiAction {
  name?: string;
  label: string;
  value: string | number | boolean;
  icon?: IconDefinition;
  onSelect: () => void;
}

export interface MenuListItemMultiProps {
  title: string;
  requiredPermission?: ResolvablePermission;
  initialValue?: MenuListItemMultiAction;
  selected: boolean;
  icon: IconDefinition;
  actions: MenuListItemMultiAction[];
}

export const MenuListItemMulti: React.FC<MenuListItemMultiProps> = memo(
  ({ selected, title, actions, icon, initialValue, requiredPermission }) => {

    const t = useTranslate();
    const [curState, setCurState] = useState(0);
    const userPerms = usePermissionsValue();
    const { enqueueSnackbar } = useSnackbar();
    const { setTooltipText } = useTooltip();

    const isUserAllowed = requiredPermission && userHasPerm(requiredPermission, userPerms);

    const compMounted = useRef(false);

    const divRef = useRef<HTMLDivElement | null>(null);

    const showNotAllowedAlert = () => {
      enqueueSnackbar(t("nui_menu.misc.no_perms"), { variant: "error" });
    };

    useEffect(() => {
      if (selected && divRef) {
        divRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "start",
        });
      }
    }, [selected]);

    // Mount/unmount detection
    // We will only run this hook after initial mount
    // and not on unmount.
    // NOTE: This hook does not work if actions prop are dynamic
    useEffect(() => {
      if (!compMounted.current) {
        compMounted.current = true;
        // We will set the initial value of the item based on the passed initial value
        const index = actions.findIndex((a) => a.value === initialValue?.value);
        setCurState(index > -1 ? index : 0);
      }
    }, [curState]);

    useEffect(() => {
      if (actions[curState]?.label && selected) {
        setTooltipText(actions[curState]?.label);
      }
    }, [curState, selected]);

    const handleLeftArrow = () => {
      if (!selected) return;

      fetchNui("playSound", "move").catch();
      const nextEstimatedItem = curState - 1;
      const nextItem =
        nextEstimatedItem < 0 ? actions.length - 1 : nextEstimatedItem;
      setCurState(nextItem);
    };

    const handleRightArrow = () => {
      if (!selected) return;

      fetchNui("playSound", "move");
      const nextEstimatedItem = curState + 1;
      const nextItem =
        nextEstimatedItem >= actions.length ? 0 : nextEstimatedItem;
      setCurState(nextItem);
    };

    const handleEnter = () => {
      if (!selected) return;
      if (!isUserAllowed) return showNotAllowedAlert();

      fetchNui("playSound", "enter").catch();
      actions[curState].onSelect();
    };

    useKeyboardNavigation({
      onRightDown: handleRightArrow,
      onLeftDown: handleLeftArrow,
      onEnterDown: handleEnter,
      disableOnFocused: true,
    });

    return (
      <div ref={divRef} role="menuitem" aria-current={selected} className={itemClasses(selected, Boolean(isUserAllowed))}>
        <Icon icon={actions[curState]?.icon ?? icon} className="w-5" />
        <span className="flex-1">
          {title}: <span className={cn(!selected && "text-muted")}>{actions[curState]?.name ?? "???"}</span>
        </span>
        <span className={cn("flex gap-1.5", !selected && "text-muted")}>
          <Icon icon={faChevronLeft} className="size-2.5" />
          <Icon icon={faChevronRight} className="size-2.5" />
        </span>
      </div>
    );
  }
);
