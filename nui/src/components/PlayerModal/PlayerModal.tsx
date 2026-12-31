import { cn, CloseButton, Modal } from "@heroui/react";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faBan, faBolt, faBook, faList, faUser } from "@fortawesome/free-solid-svg-icons";
import { Icon, Loading } from "../ui";
import {
  useAssociatedPlayerValue,
  usePlayerDetailsValue,
} from "../../state/playerDetails.state";
import { useTranslate } from "react-polyglot";
import { DialogBaseView } from "./Tabs/DialogBaseView";
import { PlayerModalErrorBoundary } from "./ErrorHandling/PlayerModalErrorBoundary";
import { usePermissionsValue } from "../../state/permissions.state";
import { userHasPerm } from "../../utils/miscUtils";
import React from "react";
import type { PlayerModalSuccess } from "@shared/playerApiTypes";
import {
  PlayerModalTabs,
  usePlayerModalTabValue,
  useSetPlayerModalTab,
} from "@nui/src/state/playerModal.state";

type PlayerModalProps = {
  onClose: () => void
};
const PlayerModal: React.FC<PlayerModalProps> = ({onClose}) => {
  const playerDetails = usePlayerDetailsValue();
  const assocPlayer = useAssociatedPlayerValue();

  if (!assocPlayer) return null;

  const error = (playerDetails as any).error;

  return (
    <div className="flex h-full flex-col gap-4">
      <Modal.Header className="flex-row items-center justify-between border-b border-separator pb-4">
        <Modal.Heading className="truncate">
          <span className="text-muted">[{assocPlayer.id}]</span>{" "}
          {(playerDetails as PlayerModalSuccess)?.player?.displayName ?? assocPlayer.displayName}
        </Modal.Heading>
        <CloseButton aria-label="Close" onPress={onClose} />
      </Modal.Header>
      <div className="flex min-h-0 flex-1 gap-4">
        <PlayerModalErrorBoundary>
          {error ? (
            <p className="m-auto max-w-md text-center text-lg">{error}</p>
          ) : (
            <>
              <DialogList />
              <React.Suspense fallback={<Loading />}>
                <DialogBaseView />
              </React.Suspense>
            </>
          )}
        </PlayerModalErrorBoundary>
      </div>
    </div>
  );
};

interface DialogTabProps {
  title: string;
  tab: PlayerModalTabs;
  curTab: PlayerModalTabs;
  icon: IconDefinition;
  isDisabled?: boolean;
}

const DialogTab: React.FC<DialogTabProps> = ({
  isDisabled,
  curTab,
  tab,
  icon,
  title,
}) => {
  const setTab = useSetPlayerModalTab();

  const isSelected = curTab === tab;

  return (
    <button
      type="button"
      aria-current={isSelected}
      disabled={isDisabled}
      onClick={() => setTab(tab)}
      className={cn(
        "flex h-10 cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors",
        "hover:bg-surface-tertiary focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40",
        isSelected && (tab === PlayerModalTabs.BAN
          ? "bg-danger text-danger-foreground hover:bg-danger"
          : "bg-accent text-accent-foreground hover:bg-accent")
      )}
    >
      <Icon icon={icon} className="w-5" />
      {title}
    </button>
  );
};

const DialogList: React.FC = () => {
  const curTab = usePlayerModalTabValue();
  const t = useTranslate();
  const playerPerms = usePermissionsValue();

  return (
    <nav className="flex w-48 shrink-0 flex-col gap-1 border-r border-separator pr-4">
      <DialogTab
        title={t("nui_menu.player_modal.tabs.actions")}
        tab={PlayerModalTabs.ACTIONS}
        curTab={curTab}
        icon={faBolt}
      />
      <DialogTab
        title={t("nui_menu.player_modal.tabs.info")}
        tab={PlayerModalTabs.INFO}
        curTab={curTab}
        icon={faUser}
      />
      <DialogTab
        title={t("nui_menu.player_modal.tabs.ids")}
        tab={PlayerModalTabs.IDENTIFIERS}
        curTab={curTab}
        icon={faList}
      />
      <DialogTab
        title={t("nui_menu.player_modal.tabs.history")}
        tab={PlayerModalTabs.HISTORY}
        curTab={curTab}
        icon={faBook}
      />
      <DialogTab
        title={t("nui_menu.player_modal.tabs.ban")}
        tab={PlayerModalTabs.BAN}
        curTab={curTab}
        icon={faBan}
        isDisabled={!userHasPerm("players.ban", playerPerms)}
      />
    </nav>
  );
};

export default PlayerModal;
