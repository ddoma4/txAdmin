import React, { useState } from "react";
import { Button, ComboBox, Input, Label, ListBox } from "@heroui/react";
import { OptionSelect } from "../../ui";
import {
  useAssociatedPlayerValue,
  usePlayerDetailsValue,
} from "../../../state/playerDetails.state";
import { fetchWebPipe } from "../../../utils/fetchWebPipe";
import { useSnackbar } from "@nui/src/provider/SnackbarProvider";
import { useTranslate } from "react-polyglot";
import { usePlayerModalContext } from "../../../provider/PlayerModalProvider";
import { userHasPerm } from "../../../utils/miscUtils";
import { usePermissionsValue } from "../../../state/permissions.state";
import { DialogLoadError } from "./DialogLoadError";
import { GenericApiErrorResp, GenericApiResp } from "@shared/genericApiTypes";
import { useSetPlayerModalVisibility } from "@nui/src/state/playerModal.state";
import type { BanTemplatesDataType, BanDurationType } from "@shared/otherTypes";

//Helpers - yoinked from the web ui code
const maxReasonSize = 128;
const defaultDurations = ['permanent', '2 hours', '8 hours', '1 day', '2 days', '1 week', '2 weeks'];
const banDurationToString = (duration: BanDurationType) => {
  if (duration === 'permanent') return 'permanent';
  if (typeof duration === 'string') return duration;
  const pluralizedString = duration.value === 1 ? duration.unit.slice(0, -1) : duration.unit;
  return `${duration.value} ${pluralizedString}`;
}
const banDurationToShortString = (duration: BanDurationType) => {
  if (typeof duration === 'string') {
    return duration === 'permanent' ? 'PERM' : duration;
  }

  let suffix: string;
  if (duration.unit === 'hours') {
    suffix = 'h';
  } else if (duration.unit === 'days') {
    suffix = 'd';
  } else if (duration.unit === 'weeks') {
    suffix = 'w';
  } else if (duration.unit === 'months') {
    suffix = 'mo';
  } else {
    suffix = duration.unit;
  }
  return `${duration.value}${suffix}`;
}

const DialogBanView: React.FC = () => {
  const assocPlayer = useAssociatedPlayerValue();
  const playerDetails = usePlayerDetailsValue();
  const [reason, setReason] = useState("");
  const [duration, setDuration] = useState("2 hours");
  const [customDuration, setCustomDuration] = useState("hours");
  const [customDurLength, setCustomDurLength] = useState("1");
  const t = useTranslate();
  const setModalOpen = useSetPlayerModalVisibility();
  const { enqueueSnackbar } = useSnackbar();
  const { showNoPerms } = usePlayerModalContext();
  const playerPerms = usePermissionsValue();

  if (typeof assocPlayer !== "object") {
    return <DialogLoadError />;
  }

  const handleBan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userHasPerm("players.ban", playerPerms)) return showNoPerms("Ban");

    const trimmedReason = reason.trim();
    if (!trimmedReason.length) {
      enqueueSnackbar(t("nui_menu.player_modal.ban.reason_required"), {
        variant: "error",
      });
      return;
    }

    const actualDuration = duration === "custom"
      ? `${customDurLength} ${customDuration}`
      : duration;

    fetchWebPipe<GenericApiResp>(
      `/player/ban?mutex=current&netid=${assocPlayer.id}`,
      {
        method: "POST",
        data: {
          reason: trimmedReason,
          duration: actualDuration,
        },
      }
    )
      .then((result) => {
        if ("success" in result && result.success) {
          setModalOpen(false);
          enqueueSnackbar(t(`nui_menu.player_modal.ban.success`), {
            variant: "success",
          });
        } else {
          enqueueSnackbar(
            (result as GenericApiErrorResp).error ?? t("nui_menu.misc.unknown_error"),
            { variant: "error" }
          );
        }
      })
      .catch((error) => {
        enqueueSnackbar((error as Error).message, { variant: "error" });
      });
  };

  const banDurations = [
    {
      value: "2 hours",
      label: `2 ${t("nui_menu.player_modal.ban.hours")}`,
    },
    {
      value: "8 hours",
      label: `8 ${t("nui_menu.player_modal.ban.hours")}`,
    },
    {
      value: "1 day",
      label: `1 ${t("nui_menu.player_modal.ban.days")}`,
    },
    {
      value: "2 days",
      label: `2 ${t("nui_menu.player_modal.ban.days")}`,
    },
    {
      value: "1 week",
      label: `1 ${t("nui_menu.player_modal.ban.weeks")}`,
    },
    {
      value: "2 weeks",
      label: `2 ${t("nui_menu.player_modal.ban.weeks")}`,
    },
    {
      value: "permanent",
      label: t("nui_menu.player_modal.ban.permanent"),
    },
    {
      value: "custom",
      label: t("nui_menu.player_modal.ban.custom"),
    },
  ];

  const customBanLength = [
    {
      value: "hours",
      label: t("nui_menu.player_modal.ban.hours"),
    },
    {
      value: "days",
      label: t("nui_menu.player_modal.ban.days"),
    },
    {
      value: "weeks",
      label: t("nui_menu.player_modal.ban.weeks"),
    },
    {
      value: "months",
      label: t("nui_menu.player_modal.ban.months"),
    },
  ];

  //Handling ban templates
  const banTemplates: BanTemplatesDataType[] = (playerDetails as any)?.banTemplates ?? [];

  const handleTemplateChange = (templateId: unknown) => {
    const template = banTemplates.find(template => template.id === templateId);
    if (!template) return;
    setReason(template.reason);

    const processedDuration = banDurationToString(template.duration);
    if (defaultDurations.includes(processedDuration)) {
      setDuration(processedDuration);
    } else if (typeof template.duration === 'object') {
      setDuration('custom');
      setCustomDurLength(template.duration.value.toString());
      setCustomDuration(template.duration.unit);
    }
  }

  return (
    <form onSubmit={handleBan} className="flex flex-col items-start gap-5">
      <h3 className="text-lg font-medium">{t("nui_menu.player_modal.ban.title")}</h3>
      <ComboBox
        autoFocus
        allowsCustomValue
        className="flex flex-col gap-2 w-full"
        variant="secondary"
        inputValue={reason}
        onInputChange={setReason}
        onSelectionChange={handleTemplateChange}
      >
        <Label>Reason</Label>
        <ComboBox.InputGroup>
          <Input />
          <ComboBox.Trigger />
        </ComboBox.InputGroup>
        <ComboBox.Popover className="w-(--trigger-width)">
          <ListBox>
            {banTemplates.map(({ id, duration, reason }) => (
              <ListBox.Item key={id} id={id} textValue={reason}>
                <span className="min-w-10 tabular-nums text-muted">{banDurationToShortString(duration)}</span>
                {reason.length > maxReasonSize ? reason.slice(0, maxReasonSize - 3) + '...' : reason}
              </ListBox.Item>
            ))}
          </ListBox>
        </ComboBox.Popover>
      </ComboBox>
      <div className="w-full space-y-3">
        <OptionSelect
          className="w-full"
          label={t("nui_menu.player_modal.ban.duration_placeholder")}
          value={duration}
          onChange={setDuration}
          options={banDurations}
        />
        {duration === "custom" && (
          <div className="flex gap-3">
            <Input
              type="number" min={1} required variant="secondary" className="w-28"
              aria-label={t("nui_menu.player_modal.ban.custom")}
              value={customDurLength}
              onChange={(e) => setCustomDurLength(e.target.value)}
            />
            <OptionSelect
              hideLabel className="flex-1" label={t("nui_menu.player_modal.ban.custom")}
              value={customDuration} onChange={setCustomDuration} options={customBanLength}
            />
          </div>
        )}
        <p className="text-xs text-muted">{t("nui_menu.player_modal.ban.helper_text")}</p>
      </div>
      <Button variant="danger" type="submit">{t("nui_menu.player_modal.ban.submit")}</Button>
    </form>
  );
};

export default DialogBanView;
