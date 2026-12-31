import React from "react";
import { cn } from "@heroui/react";
import { PlayerPageHeader } from "./PlayerPageHeader";
import { useFilteredSortedPlayers } from "../../state/players.state";
import { PlayersListEmpty } from "./PlayersListEmpty";
import { PlayersListGrid } from "./PlayersListGrid";
import { usePlayerListListener } from "../../hooks/usePlayerListListener";

export const PlayersPage: React.FC<{ visible: boolean }> = ({ visible }) => {
  const players = useFilteredSortedPlayers();

  usePlayerListListener();

  return (
    <div className={cn("tx-panel mt-4 mb-20 flex min-h-0 flex-1 flex-col gap-4 p-6", !visible && "hidden")}>
      <PlayerPageHeader />
      <div className="min-h-0 flex-1">
        {players.length ? <PlayersListGrid /> : <PlayersListEmpty />}
      </div>
    </div>
  );
};
