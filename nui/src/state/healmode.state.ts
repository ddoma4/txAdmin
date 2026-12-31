import { atom, useAtom } from "jotai";

export enum HealMode {
  SELF,
  ALL,
}

const healMode = atom(HealMode.SELF);

export const useHealMode = () => useAtom(healMode);
