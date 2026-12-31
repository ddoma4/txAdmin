import React, { memo } from "react";
import { cn } from "@heroui/react";
import {
  faCar, faHelicopter, faMotorcycle, faPersonWalking, faQuestion, faShip, faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { useSetAssociatedPlayer } from "../../state/playerDetails.state";
import { formatDistance } from "../../utils/miscUtils";
import { useTranslate } from "react-polyglot";
import { PlayerData } from "../../hooks/usePlayerListListener";
import { useSetPlayerModalVisibility } from "@nui/src/state/playerModal.state";
import { Icon } from "../ui";

const statusIcons = {
  unknown: faQuestion,
  walking: faPersonWalking,
  driving: faCar,
  boating: faShip,
  biking: faMotorcycle,
  flying: faHelicopter,
};

const getHealthColor = (health: number) => {
  if (health === -1) return "bg-default";
  else if (health <= 20) return "bg-danger";
  else if (health <= 60) return "bg-warning";
  else return "bg-success";
};

const PlayerCard: React.FC<{ playerData: PlayerData }> = ({ playerData }) => {
  const setModalOpen = useSetPlayerModalVisibility();
  const setAssociatedPlayer = useSetAssociatedPlayer();
  const t = useTranslate();
  const { id, displayName, vType, dist, health, admin } = playerData;

  const handlePlayerClick = () => {
    setAssociatedPlayer(playerData);
    setModalOpen(true);
  };

  return (
    <button
      type="button"
      className="flex cursor-pointer flex-col gap-3 rounded-xl bg-surface-secondary p-4 text-left transition-colors hover:bg-surface-tertiary focus-visible:outline-2 focus-visible:outline-accent"
      onClick={handlePlayerClick}
    >
      <span className="flex w-full items-center gap-2">
        <span title={vType.charAt(0).toUpperCase() + vType.slice(1)}>
          <Icon icon={statusIcons[vType] ?? faQuestion} className="w-5 text-accent" />
        </span>
        <span className="text-muted tabular-nums">{id}</span>
        {admin && <Icon icon={faShieldHalved} className="size-3.5 text-accent" />}
        <span className="min-w-0 flex-1 truncate font-medium">{displayName}</span>
        <span className="whitespace-nowrap text-muted">{dist < 0 ? `?? m` : formatDistance(dist)}</span>
      </span>
      <span
        className="block h-1.5 w-full overflow-hidden rounded-full bg-default"
        title={t("nui_menu.page_players.card.health", { percentHealth: health ?? '0' })}
      >
        <span className={cn("block h-full rounded-full", getHealthColor(health))} style={{ width: `${Math.max(0, health)}%` }} />
      </span>
    </button>
  );
};

export default memo(PlayerCard);
