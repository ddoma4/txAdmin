import React, { useEffect, useState } from "react";
import { Input, Label } from "@heroui/react";
import {
  PlayerDataFilter,
  PlayerDataSort,
  usePlayersFilterBy,
  usePlayersSortBy,
  usePlayersState,
  usePlayersSearch,
  useSetPlayersFilterIsTemp,
} from "../../state/players.state";
import { useServerCtxValue } from "../../state/server.state";
import { useTranslate } from "react-polyglot";
import { useSetListenForExit } from "../../state/keys.state";
import { OptionSelect } from "../ui";
import { useDebounce } from "@nui/src/hooks/useDebouce";

export const PlayerPageHeader: React.FC = () => {
  const [filterType, setFilterType] = usePlayersFilterBy();
  const [sortType, setSortType] = usePlayersSortBy();
  const [playerSearch, setPlayerSearch] = usePlayersSearch();
  const allPlayers = usePlayersState();
  const [searchVal, setSearchVal] = useState("");
  const setPlayersFilterIsTemp = useSetPlayersFilterIsTemp();
  const serverCtx = useServerCtxValue();
  const t = useTranslate();

  const debouncedInput = useDebounce<string>(searchVal, 500);

  const setListenForExit = useSetListenForExit();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
    setPlayersFilterIsTemp(false);
  };

  useEffect(() => {
    setPlayerSearch(debouncedInput);
  }, [debouncedInput]);

  // Synchronize filter from player state, used for optional args in /tx
  useEffect(() => {
    setSearchVal(playerSearch);
  }, [playerSearch]);


  const playerTranslation = t("nui_menu.page_players.misc.players");
  const oneSyncStatus = serverCtx.oneSync.status 
    ? `OneSync (${serverCtx.oneSync.type})` 
    : `OneSync Off`;
  const playerCountText = `${allPlayers.length}/${serverCtx.maxClients} ${playerTranslation} - ${oneSyncStatus}`;

  const byId = t("nui_menu.page_players.sort.id");
  const byDistance = t("nui_menu.page_players.sort.distance");
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold">{t("nui_menu.page_players.misc.online_players")}</h1>
        <p className="text-sm text-muted">{playerCountText}</p>
      </div>
      <div className="flex items-end gap-3">
        <div className="flex flex-col gap-1">
          <Label htmlFor="player-search">{t("nui_menu.page_players.misc.search")}</Label>
          <Input
            id="player-search"
            variant="secondary"
            className="w-52"
            value={searchVal}
            onChange={handleSearchChange}
            //Otherwise the backspace key would close the menu
            onFocus={() => setListenForExit(false)}
            onBlur={() => setListenForExit(true)}
          />
        </div>
        <OptionSelect
          className="w-52"
          label={t("nui_menu.page_players.filter.label")}
          value={filterType ?? PlayerDataFilter.NoFilter}
          onChange={(value) => setFilterType(value as PlayerDataFilter)}
          options={[
            { value: PlayerDataFilter.NoFilter, label: t("nui_menu.page_players.filter.no_filter") },
            { value: PlayerDataFilter.IsAdmin, label: t("nui_menu.page_players.filter.is_admin") },
            { value: PlayerDataFilter.IsInjured, label: t("nui_menu.page_players.filter.is_injured") },
            { value: PlayerDataFilter.InVehicle, label: t("nui_menu.page_players.filter.in_vehicle") },
          ]}
        />
        <OptionSelect
          className="w-60"
          label={t("nui_menu.page_players.sort.label")}
          value={sortType ?? PlayerDataSort.IdJoinedFirst}
          onChange={(value) => setSortType(value as PlayerDataSort)}
          options={[
            { value: PlayerDataSort.IdJoinedFirst, label: `${byId} (${t("nui_menu.page_players.sort.joined_first")})` },
            { value: PlayerDataSort.IdJoinedLast, label: `${byId} (${t("nui_menu.page_players.sort.joined_last")})` },
            { value: PlayerDataSort.DistanceClosest, label: `${byDistance} (${t("nui_menu.page_players.sort.closest")})` },
            { value: PlayerDataSort.DistanceFarthest, label: `${byDistance} (${t("nui_menu.page_players.sort.farthest")})` },
          ]}
        />
      </div>
    </div>
  );
};
