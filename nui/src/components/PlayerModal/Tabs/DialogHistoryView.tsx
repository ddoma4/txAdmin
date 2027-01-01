import React from "react";
import { Button, cn } from "@heroui/react";
import {
  useForcePlayerRefresh,
  usePlayerDetailsValue,
} from "../../../state/playerDetails.state";
import { useTranslate } from "react-polyglot";
import { DialogLoadError } from "./DialogLoadError";
import { PlayerHistoryItem } from "@shared/playerApiTypes";
import { useSnackbar } from "@nui/src/provider/SnackbarProvider";
import { fetchWebPipe } from "@nui/src/utils/fetchWebPipe";
import { GenericApiErrorResp, GenericApiResp } from "@shared/genericApiTypes";
import { tsToLocaleDateTime, userHasPerm } from "@nui/src/utils/miscUtils";
import { usePermissionsValue } from "@nui/src/state/permissions.state";

type ActionCardProps = {
  action: PlayerHistoryItem;
  permsDisableWarn: boolean;
  permsDisableBan: boolean;
  serverTime: number;
  btnAction: () => void;
};
const ActionCard: React.FC<ActionCardProps> = ({
  action,
  permsDisableWarn,
  permsDisableBan,
  serverTime,
  btnAction,
}) => {
  const t = useTranslate();

  const revokeButonDisabled =
    action.revokedBy !== undefined ||
    (action.type == "warn" && permsDisableWarn) ||
    (action.type == "ban" && permsDisableBan);

  let footerNote, actionColor, actionMessage;
  if (action.type == "ban") {
    actionColor = "border-danger";
    actionMessage = t("nui_menu.player_modal.history.banned_by", {
      author: action.author,
    });
  } else if (action.type == "warn") {
    actionColor = "border-warning";
    actionMessage = t("nui_menu.player_modal.history.warned_by", {
      author: action.author,
    });
  }
  if (action.revokedBy) {
    actionColor = "border-default";
    footerNote = t("nui_menu.player_modal.history.revoked_by", {
      author: action.revokedBy,
    });
  }
  if (typeof action.exp == "number") {
    const expirationDate = tsToLocaleDateTime(action.exp, "medium");
    footerNote =
      action.exp < serverTime
        ? t("nui_menu.player_modal.history.expired_at", {
          date: expirationDate,
        })
        : t("nui_menu.player_modal.history.expires_at", {
          date: expirationDate,
        });
  }

  return (
    <li className={cn("space-y-1.5 rounded-lg border-l-4 bg-surface-secondary px-4 py-3 text-sm", actionColor)}>
      <div className="flex items-center justify-between gap-2">
        <strong className="font-medium">{actionMessage}</strong>
        <span className="flex items-center gap-2 tabular-nums text-xs text-muted">
          ({action.id}) {tsToLocaleDateTime(action.ts, "medium")}
          <Button size="sm" variant="tertiary" onPress={btnAction} isDisabled={revokeButonDisabled}>
            {t("nui_menu.player_modal.history.btn_revoke")}
          </Button>
        </span>
      </div>
      <p className="break-words text-muted">{action.reason}</p>
      {footerNote && <p className="text-xs text-muted">{footerNote}</p>}
    </li>
  );
};

const DialogHistoryView: React.FC = () => {
  const { enqueueSnackbar } = useSnackbar();
  const playerDetails = usePlayerDetailsValue();
  const forceRefresh = useForcePlayerRefresh();
  const userPerms = usePermissionsValue();
  const t = useTranslate();
  if ("error" in playerDetails) return <DialogLoadError />;

  //slice is required to clone the array
  const playerActionHistory = playerDetails.player.actionHistory
    .slice()
    .reverse();

  const handleRevoke = async (actionId: string) => {
    try {
      const result = await fetchWebPipe<GenericApiResp>(
        `/history/revokeAction`,
        {
          method: "POST",
          data: { actionId },
        }
      );
      if ("success" in result && result.success === true) {
        forceRefresh((val) => val + 1);
        enqueueSnackbar(t(`nui_menu.player_modal.history.revoked_success`), {
          variant: "success",
        });
      } else {
        enqueueSnackbar(
          (result as GenericApiErrorResp).error ?? t("nui_menu.misc.unknown_error"),
          { variant: "error" }
        );
      }
    } catch (error) {
      enqueueSnackbar((error as Error).message, { variant: "error" });
    }
  };

  const hasWarnPerm = userHasPerm('players.warn', userPerms);
  const hasBanPerm = userHasPerm('players.ban', userPerms);

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-medium">Related History:</h3>
      {!playerActionHistory?.length ? (
        <p className="text-muted">No history found for this player.</p>
      ) : (
        <ul className="space-y-2">
          {playerActionHistory.map((action) => (
            <ActionCard
              key={action.id}
              action={action}
              permsDisableWarn={!hasWarnPerm}
              permsDisableBan={!hasBanPerm}
              serverTime={playerDetails.serverTime}
              btnAction={() => {
                handleRevoke(action.id);
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

export default DialogHistoryView;
