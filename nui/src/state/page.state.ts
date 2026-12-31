import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";

export enum txAdminMenuPage {
  Main,
  Players,
  IFrame,
  PlayerModalOnly,
}

const pageState = atom<txAdminMenuPage>(0);

export const usePage = () => useAtom(pageState);

export const useSetPage = () => useSetAtom(pageState);

export const usePageValue = () => useAtomValue(pageState);
