import React, { ReactNode } from "react";
import { atom, getDefaultStore, useAtomValue } from "jotai";
import { cn } from "@heroui/react";
import { CircleCheck, CircleAlert, Info, CircleX } from "lucide-react";
import { Icon } from "../components/ui";

type SnackbarOptions = {
  variant?: "default" | "success" | "error" | "warning" | "info";
  persist?: boolean;
  autoHideDuration?: number;
  anchorOrigin?: { vertical: "top" | "bottom"; horizontal: "left" | "center" | "right" };
};
type Snackbar = Required<Pick<SnackbarOptions, "variant" | "anchorOrigin">> & { id: number; content: ReactNode };

const MAX_SNACKBARS = 5;
const snackbarsAtom = atom<(Snackbar & { persist: boolean })[]>([]);
const store = getDefaultStore();
let lastId = 0;

const closeSnackbar = (id: number) => store.set(snackbarsAtom, (list) => list.filter((x) => x.id !== id));

const enqueueSnackbar = (
  content: ReactNode,
  { variant = "default", persist = false, autoHideDuration = 5000, anchorOrigin = { vertical: "bottom", horizontal: "center" } }: SnackbarOptions = {}
) => {
  const id = ++lastId;
  store.set(snackbarsAtom, (list) => {
    //The persistent ones are closed by who made them
    const tooMany = list.filter((x) => !x.persist).slice(0, -(MAX_SNACKBARS - 1));
    return [...list.filter((x) => !tooMany.includes(x)), { id, content, variant, persist, anchorOrigin }];
  });
  if (!persist) setTimeout(() => closeSnackbar(id), autoHideDuration);
  return id;
};

const api = { enqueueSnackbar, closeSnackbar };
export const useSnackbar = () => api;

const types = {
  default: { icon: Info, className: "text-muted" },
  info: { icon: Info, className: "text-accent" },
  success: { icon: CircleCheck, className: "text-success" },
  warning: { icon: CircleAlert, className: "text-warning" },
  error: { icon: CircleX, className: "text-danger" },
};
const places = {
  "top-left": "top-4 left-4", "top-center": "top-4 left-1/2 -translate-x-1/2", "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4", "bottom-center": "bottom-4 left-1/2 -translate-x-1/2", "bottom-right": "bottom-4 right-4",
} as const;

export const Snackbars: React.FC = () => {
  const snackbars = useAtomValue(snackbarsAtom);
  return (
    // Without the attribute, an open dialog would hide this and close when it is clicked
    <div data-react-aria-top-layer="true">
      {Object.entries(places).map(([place, className]) => (
        <div key={place} className={cn("pointer-events-none fixed z-[calc(var(--z-index-overlay)+1)] flex w-max max-w-md flex-col gap-2", className)}>
          {snackbars
            .filter(({ anchorOrigin }) => place === `${anchorOrigin.vertical}-${anchorOrigin.horizontal}`)
            .map(({ id, content, variant }) => (
              <div key={id} role="status" className="tx-panel animate-in fade-in-0 zoom-in-95 flex min-w-80 gap-3 rounded-2xl p-3">
                <span className="grid size-8 shrink-0 place-items-center self-center rounded-full bg-surface-secondary">
                  <Icon icon={types[variant].icon} className={types[variant].className} />
                </span>
                <div className="min-w-0 self-center text-sm wrap-break-word">{content}</div>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
};
