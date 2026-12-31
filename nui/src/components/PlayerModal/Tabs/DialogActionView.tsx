import React from "react";
import { Button } from "@heroui/react";
import {
  useAssociatedPlayerValue,
  usePlayerDetailsValue,
} from "../../../state/playerDetails.state";
import { fetchWebPipe } from "../../../utils/fetchWebPipe";
import { fetchNui } from "../../../utils/fetchNui";
import { useDialogContext } from "../../../provider/DialogProvider";
import { useSnackbar } from "@nui/src/provider/SnackbarProvider";
import { useIFrameCtx } from "../../../provider/IFrameProvider";
import { usePlayerModalContext } from "../../../provider/PlayerModalProvider";
import { userHasPerm } from "../../../utils/miscUtils";
import { useTranslate } from "react-polyglot";
import { ResolvablePermission, usePermissionsValue } from "../../../state/permissions.state";
import { DialogLoadError } from "./DialogLoadError";
import { useServerCtxValue } from "../../../state/server.state";
import { GenericApiErrorResp, GenericApiResp } from "@shared/genericApiTypes";
import { useSetPlayerModalVisibility } from "@nui/src/state/playerModal.state";

const DialogActionView: React.FC = () => {
  const { openDialog } = useDialogContext();
  const playerDetails = usePlayerDetailsValue();
  const assocPlayer = useAssociatedPlayerValue();
  const { enqueueSnackbar } = useSnackbar();
  const t = useTranslate();
  const { goToFramePage } = useIFrameCtx();
  const serverCtx = useServerCtxValue();
  const playerPerms = usePermissionsValue();
  const setModalOpen = useSetPlayerModalVisibility();
  const { closeMenu, showNoPerms } = usePlayerModalContext();
  if ("error" in playerDetails) return <DialogLoadError />;

  //Helper
  const handleGenericApiResponse = (
    result: GenericApiResp,
    successMessageKey: string
  ) => {
    if ("success" in result && result.success === true) {
      enqueueSnackbar(t(`nui_menu.player_modal.actions.${successMessageKey}`), {
        variant: "success",
      });
    } else {
      enqueueSnackbar(
        (result as GenericApiErrorResp).error ?? t("nui_menu.misc.unknown_error"),
        { variant: "error" }
      );
    }
  };

  //Moderation
  const handleDM = () => {
    if (!userHasPerm("players.direct_message", playerPerms))
      return showNoPerms("Direct Message");

    openDialog({
      title: `${t(
        "nui_menu.player_modal.actions.moderation.dm_dialog.title"
      )} ${assocPlayer.displayName}`,
      description: t(
        "nui_menu.player_modal.actions.moderation.dm_dialog.description"
      ),
      placeholder: t(
        "nui_menu.player_modal.actions.moderation.dm_dialog.placeholder"
      ),
      onSubmit: async (message: string) => {
        try {
          const result = await fetchWebPipe<GenericApiResp>(
            `/player/message?mutex=current&netid=${assocPlayer.id}`,
            {
              method: "POST",
              data: { message: message.trim() },
            }
          );
          handleGenericApiResponse(result, "moderation.dm_dialog.success");
        } catch (error) {
          enqueueSnackbar((error as Error).message, { variant: "error" });
        }
      },
    });
  };

  const handleWarn = () => {
    if (!userHasPerm("players.warn", playerPerms)) return showNoPerms("Warn");

    openDialog({
      title: `${t(
        "nui_menu.player_modal.actions.moderation.warn_dialog.title"
      )} ${assocPlayer.displayName}`,
      description: t(
        "nui_menu.player_modal.actions.moderation.warn_dialog.description"
      ),
      placeholder: t(
        "nui_menu.player_modal.actions.moderation.warn_dialog.placeholder"
      ),
      onSubmit: async (reason: string) => {
        try {
          const result = await fetchWebPipe<GenericApiResp>(
            `/player/warn?mutex=current&netid=${assocPlayer.id}`,
            {
              method: "POST",
              data: { reason: reason.trim() },
            }
          );
          handleGenericApiResponse(result, "moderation.warn_dialog.success");
        } catch (error) {
          enqueueSnackbar((error as Error).message, { variant: "error" });
        }
      },
    });
  };

  const handleKick = () => {
    if (!userHasPerm("players.kick", playerPerms)) return showNoPerms("Kick");

    openDialog({
      title: `${t(
        "nui_menu.player_modal.actions.moderation.kick_dialog.title"
      )} ${assocPlayer.displayName}`,
      description: t(
        "nui_menu.player_modal.actions.moderation.kick_dialog.description"
      ),
      placeholder: t(
        "nui_menu.player_modal.actions.moderation.kick_dialog.placeholder"
      ),
      onSubmit: async (reason: string) => {
        try {
          const result = await fetchWebPipe<GenericApiResp>(
            `/player/kick?mutex=current&netid=${assocPlayer.id}`,
            {
              method: "POST",
              data: { reason: reason.trim() },
            }
          );
          handleGenericApiResponse(result, "moderation.kick_dialog.success");
        } catch (error) {
          enqueueSnackbar((error as Error).message, { variant: "error" });
        }
      },
    });
  };

  const handleSetAdmin = () => {
    if (!userHasPerm("manage.admins", playerPerms)) {
      return showNoPerms("Manage Admins");
    }
    //If the playerDetails is available
    const params = new URLSearchParams();
    if (typeof playerDetails.player.netid === "number") {
      params.set("autofill", "true");
      params.set("name", playerDetails.player.pureName);

      for (const id of playerDetails.player.idsOnline) {
        if (id.startsWith("discord:")) {
          params.set("discord", id);
        } else if (id.startsWith("fivem:")) {
          params.set("citizenfx", id);
        }
      }
    }

    // TODO: Change iFrame Src through Provider?
    goToFramePage(`/admins?${params}`);
    setModalOpen(false);
  };

  //Interaction
  const handleHeal = () => {
    if (!userHasPerm("players.heal", playerPerms)) return showNoPerms("Heal");

    fetchNui("healPlayer", { id: assocPlayer.id });
    enqueueSnackbar(
      t("nui_menu.player_modal.actions.interaction.notifications.heal_player"),
      { variant: "success" }
    );
  };

  const handleGoTo = () => {
    if (!userHasPerm("players.teleport", playerPerms))
      return showNoPerms("Teleport");

    // Only works with onesync because server needs to know the player's coords
    if (!serverCtx.oneSync.status) {
      return enqueueSnackbar(t("nui_menu.misc.onesync_error"), {
        variant: "error",
      });
    }

    closeMenu();
    fetchNui("tpToPlayer", { id: assocPlayer.id });
    enqueueSnackbar(
      t("nui_menu.player_modal.actions.interaction.notifications.tp_player"),
      { variant: "success" }
    );
  };

  const handleBring = () => {
    if (!userHasPerm("players.teleport", playerPerms))
      return showNoPerms("Teleport");

    // Only works with onesync because server needs to know the player's coords
    if (!serverCtx.oneSync.status) {
      return enqueueSnackbar(t("nui_menu.misc.onesync_error"), {
        variant: "error",
      });
    }
    
    closeMenu();
    fetchNui("summonPlayer", { id: assocPlayer.id });
    enqueueSnackbar(
      t("nui_menu.player_modal.actions.interaction.notifications.bring_player"),
      { variant: "success" }
    );
  };

  const handleSpectate = () => {
    if (!userHasPerm("players.spectate", playerPerms))
      return showNoPerms("Spectate");

    closeMenu();
    fetchNui("spectatePlayer", { id: assocPlayer.id });
  };

  const handleFreeze = () => {
    if (!userHasPerm("players.freeze", playerPerms))
      return showNoPerms("Freeze");
    fetchNui("togglePlayerFreeze", { id: assocPlayer.id });
  };

  //Troll
  const handleDrunk = () => {
    if (!userHasPerm("players.troll", playerPerms)) return showNoPerms("Troll");
    fetchNui("drunkEffectPlayer", { id: assocPlayer.id });
    enqueueSnackbar(t("nui_menu.player_modal.actions.command_sent"));
  };

  const handleSetOnFire = () => {
    if (!userHasPerm("players.troll", playerPerms)) return showNoPerms("Troll");
    fetchNui("setOnFire", { id: assocPlayer.id });
    enqueueSnackbar(t("nui_menu.player_modal.actions.command_sent"));
  };

  const handleWildAttack = () => {
    if (!userHasPerm("players.troll", playerPerms)) return showNoPerms("Troll");
    fetchNui("wildAttack", { id: assocPlayer.id });
    enqueueSnackbar(t("nui_menu.player_modal.actions.command_sent"));
  };

  const groups: { title: string; options: { label: string; perm: ResolvablePermission; onPress: () => void }[] }[] = [
    {
      title: t("nui_menu.player_modal.actions.moderation.title"),
      options: [
        { label: t("nui_menu.player_modal.actions.moderation.options.dm"), perm: "players.direct_message", onPress: handleDM },
        { label: t("nui_menu.player_modal.actions.moderation.options.warn"), perm: "players.warn", onPress: handleWarn },
        { label: t("nui_menu.player_modal.actions.moderation.options.kick"), perm: "players.kick", onPress: handleKick },
        { label: t("nui_menu.player_modal.actions.moderation.options.set_admin"), perm: "manage.admins", onPress: handleSetAdmin },
      ],
    },
    {
      title: t("nui_menu.player_modal.actions.interaction.title"),
      options: [
        { label: t("nui_menu.player_modal.actions.interaction.options.heal"), perm: "players.heal", onPress: handleHeal },
        { label: t("nui_menu.player_modal.actions.interaction.options.go_to"), perm: "players.teleport", onPress: handleGoTo },
        { label: t("nui_menu.player_modal.actions.interaction.options.bring"), perm: "players.teleport", onPress: handleBring },
        { label: t("nui_menu.player_modal.actions.interaction.options.spectate"), perm: "players.spectate", onPress: handleSpectate },
        { label: t("nui_menu.player_modal.actions.interaction.options.toggle_freeze"), perm: "players.freeze", onPress: handleFreeze },
      ],
    },
    {
      title: t("nui_menu.player_modal.actions.troll.title"),
      options: [
        { label: t("nui_menu.player_modal.actions.troll.options.drunk"), perm: "players.troll", onPress: handleDrunk },
        { label: t("nui_menu.player_modal.actions.troll.options.fire"), perm: "players.troll", onPress: handleSetOnFire },
        { label: t("nui_menu.player_modal.actions.troll.options.wild_attack"), perm: "players.troll", onPress: handleWildAttack },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">{t("nui_menu.player_modal.actions.title")}</h3>
      {groups.map(({ title, options }) => (
        <section key={title} className="space-y-2">
          <h4 className="text-sm text-muted">{title}</h4>
          <div className="flex flex-wrap gap-2">
            {options.map(({ label, perm, onPress }) => (
              <Button key={label} variant="tertiary" onPress={onPress} isDisabled={!userHasPerm(perm, playerPerms)}>
                {label}
              </Button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default DialogActionView;
