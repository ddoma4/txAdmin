import React, { ReactNode } from "react";
import { atom, getDefaultStore, useAtomValue } from "jotai";
import { Alert, cn } from "@heroui/react";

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

const status = { default: "default", success: "success", error: "danger", warning: "warning", info: "accent" } as const;
const places = {
  "top-left": "top-5 left-10", "top-center": "top-5 left-1/2 -translate-x-1/2", "top-right": "top-5 right-10",
  "bottom-left": "bottom-5 left-10", "bottom-center": "bottom-5 left-1/2 -translate-x-1/2", "bottom-right": "bottom-5 right-10",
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
              <Alert key={id} status={status[variant]} className="tx-panel animate-in fade-in-0 zoom-in-95">
                <Alert.Indicator />
                <Alert.Content><div className="text-sm">{content}</div></Alert.Content>
              </Alert>
            ))}
        </div>
      ))}
    </div>
  );
};
