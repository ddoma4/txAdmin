import { atom, useAtomValue, useSetAtom } from "jotai";
import { fetchWebPipe } from "../utils/fetchWebPipe";
import { debugLog } from "../utils/debugLog";
import { MockedPlayerDetails } from "../utils/constants";
import { PlayerData } from "../hooks/usePlayerListListener";
import { PlayerModalResp, PlayerModalSuccess } from "@shared/playerApiTypes";
import { GenericApiErrorResp } from "@shared/genericApiTypes";

const playerDetails = {
  selectedPlayerData: atom(async (get): Promise<PlayerModalResp | undefined> => {
      get(playerDetails.forcePlayerRefresh);
      const assocPlayer = get(playerDetails.associatedPlayer);
      if (!assocPlayer) return;
      const assocPlayerId = assocPlayer.id;

      const res: any = await fetchWebPipe<PlayerModalResp>(
        `/player?mutex=current&netid=${assocPlayerId}`,
        { mockData: MockedPlayerDetails }
      );
      debugLog("FetchWebPipe", res, "PlayerFetch");

      if (res.error) {
        return { error: (res as GenericApiErrorResp).error };
      } else if (res.player) {
        const player = (res as PlayerModalSuccess).player;
        if (player.isConnected) {
          return res;
        } else {
          return { error: 'This player is no longer connected to the server.' };
        }
      }else{
        return { error: 'Unknown error :(' };
      }
  }),
  forcePlayerRefresh: atom(0),
  associatedPlayer: atom<PlayerData | null>(null),
};

export const usePlayerDetailsValue = () =>
  useAtomValue(playerDetails.selectedPlayerData) as PlayerModalResp; //only used when there is a player

export const useForcePlayerRefresh = () =>
  useSetAtom(playerDetails.forcePlayerRefresh);

export const useAssociatedPlayerValue = () =>
  useAtomValue(playerDetails.associatedPlayer) as PlayerData;

export const useSetAssociatedPlayer = () =>
  useSetAtom(playerDetails.associatedPlayer);
