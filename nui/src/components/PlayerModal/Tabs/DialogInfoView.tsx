import React, { FormEventHandler, useEffect, useState } from "react";
import { Button, Label, TextArea } from "@heroui/react";
import {
  useForcePlayerRefresh,
  usePlayerDetailsValue,
} from "../../../state/playerDetails.state";
import { fetchWebPipe } from "../../../utils/fetchWebPipe";
import { useSnackbar } from "@nui/src/provider/SnackbarProvider";
import { useTranslate } from "react-polyglot";
import { DialogLoadError } from "./DialogLoadError";
import { GenericApiErrorResp, GenericApiResp } from "@shared/genericApiTypes";
import humanizeDuration, { Unit } from "humanize-duration";
import { tsToLocaleDate, userHasPerm } from "@nui/src/utils/miscUtils";
import {
  PlayerModalTabs,
  useSetPlayerModalTab,
} from "@nui/src/state/playerModal.state";
import { usePermissionsValue } from "@nui/src/state/permissions.state";

const DialogInfoView: React.FC = () => {
  const [note, setNote] = useState("");
  const { enqueueSnackbar } = useSnackbar();
  const playerDetails = usePlayerDetailsValue();
  const forceRefresh = useForcePlayerRefresh();
  const setTab = useSetPlayerModalTab();
  const t = useTranslate();
  const userPerms = usePermissionsValue();
  if ("error" in playerDetails) return <DialogLoadError />;
  const player = playerDetails.player;

  //Prepare vars
  const language = t("$meta.humanizer_language");
  function minsToDuration(seconds: number) {
    return humanizeDuration(seconds * 60_000, {
      language,
      round: true,
      units: ["d", "h", "m"] as Unit[],
      fallbacks: ["en"],
    });
  }

  const handleSaveNote: FormEventHandler = async (e) => {
    e.preventDefault();
    try {
      const result = await fetchWebPipe<GenericApiResp>(
        `/player/save_note?mutex=current&netid=${player.netid}`,
        {
          method: "POST",
          data: { note: note.trim() },
        }
      );
      if ("success" in result && result.success === true) {
        forceRefresh((val) => val + 1);
        enqueueSnackbar(t(`nui_menu.player_modal.info.notes_changed`), {
          variant: "success",
        });
      } else {
        enqueueSnackbar(
          (result as GenericApiErrorResp).error ?? t("nui_menu.misc.unknown_error"),
          { variant: "error" }
        );
      }
    } catch (e) {
      enqueueSnackbar(t("nui_menu.misc.unknown_error"), { variant: "error" });
    }
  };

  useEffect(() => {
    setNote(player.notes ?? "");
  }, [playerDetails]);

  //Whitelist button
  const btnChangeWhitelistStatus = async () => {
    try {
      const result = await fetchWebPipe<GenericApiResp>(
        `/player/whitelist?mutex=current&netid=${player.netid}`,
        {
          method: "POST",
          data: { status: !player.tsWhitelisted },
        }
      );
      if ("success" in result && result.success === true) {
        forceRefresh((val) => val + 1);
        enqueueSnackbar(t(`nui_menu.player_modal.info.btn_wl_success`), {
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

  //Log stuff
  const counts = { ban: 0, warn: 0 };
  for (const action of player.actionHistory) {
    counts[action.type]++;
  }
  const btnLogDetails = () => {
    setTab(PlayerModalTabs.HISTORY);
  };

  const rows: { label: string; value: React.ReactNode; button?: React.ReactNode }[] = [
    { label: t("nui_menu.player_modal.info.session_time"), value: player.sessionTime ? minsToDuration(player.sessionTime) : "--" },
    { label: t("nui_menu.player_modal.info.play_time"), value: player.playTime ? minsToDuration(player.playTime) : "--" },
    { label: t("nui_menu.player_modal.info.joined"), value: player.tsJoined ? tsToLocaleDate(player.tsJoined) : "--" },
    {
      label: t("nui_menu.player_modal.info.whitelisted_label"),
      value: player.tsWhitelisted ? tsToLocaleDate(player.tsWhitelisted) : t("nui_menu.player_modal.info.whitelisted_notyet"),
      button: (
        <Button
          size="sm"
          variant={player.tsWhitelisted ? "danger-soft" : "tertiary"}
          onPress={btnChangeWhitelistStatus}
          isDisabled={!userHasPerm('players.whitelist', userPerms) || !player.license}
        >
          {player.tsWhitelisted ? t("nui_menu.player_modal.info.btn_wl_remove") : t("nui_menu.player_modal.info.btn_wl_add")}
        </Button>
      ),
    },
    {
      label: t("nui_menu.player_modal.info.log_label"),
      value: !counts.ban && !counts.warn ? t("nui_menu.player_modal.info.log_empty") : (
        <>
          <span className="text-danger-soft-foreground">{t("nui_menu.player_modal.info.log_ban_count", { smart_count: counts.ban })}</span>
          ,&nbsp;
          <span className="text-warning">{t("nui_menu.player_modal.info.log_warn_count", { smart_count: counts.warn })}</span>
        </>
      ),
      button: <Button size="sm" variant="tertiary" onPress={btnLogDetails}>{t("nui_menu.player_modal.info.log_btn")}</Button>,
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">{t("nui_menu.player_modal.info.title")}</h3>
      <dl className="space-y-2 text-sm">
        {rows.map(({ label, value, button }) => (
          <div key={label} className="flex min-h-9 items-center gap-3">
            <dt>{label}:</dt>
            <dd className="text-muted">{value}</dd>
            {button}
          </div>
        ))}
      </dl>
      <form onSubmit={handleSaveNote} className="flex flex-col items-start gap-3">
        <Label htmlFor="player-notes">{t("nui_menu.player_modal.info.notes_placeholder")}</Label>
        <TextArea
          id="player-notes"
          autoFocus
          variant="secondary"
          className="w-full"
          rows={4}
          value={note}
          onChange={(e) => setNote(e.currentTarget.value)}
        />
        <Button type="submit">Save Note</Button>
      </form>
    </div>
  );
};

export default DialogInfoView;
