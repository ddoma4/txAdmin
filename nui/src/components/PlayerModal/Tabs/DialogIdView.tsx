import React from "react";
import { Button } from "@heroui/react";
import { faCopy } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "../../ui";
import { usePlayerDetailsValue } from "../../../state/playerDetails.state";
import { copyToClipboard } from "../../../utils/copyToClipboard";
import { useSnackbar } from "@nui/src/provider/SnackbarProvider";
import { useTranslate } from "react-polyglot";
import { DialogLoadError } from "./DialogLoadError";

const DialogIdView: React.FC = () => {
  const playerDetails = usePlayerDetailsValue();
  const { enqueueSnackbar } = useSnackbar();
  const t = useTranslate();
  if ('error' in playerDetails) return (<DialogLoadError />);

  const handleCopyToClipboard = (value: string) => {
    copyToClipboard(value, true);
    enqueueSnackbar(t("nui_menu.common.copied"), { variant: "info" });
  };

  const { idsOnline, idsOffline, hwidsOnline, hwidsOffline } = playerDetails.player;
  const allHwids = [...hwidsOnline ?? [], ...hwidsOffline ?? []];

  const renderIds = (ids: string[] | undefined, emptyText: string) => ids?.length ? ids.map((id) => (
    <div key={id} className="flex items-center gap-2 rounded-lg bg-surface-secondary py-1 pr-1 pl-3">
      <code className="flex-1 text-sm break-all">{id}</code>
      <Button isIconOnly size="sm" variant="ghost" aria-label="Copy" onPress={() => handleCopyToClipboard(id)}>
        <Icon icon={faCopy} />
      </Button>
    </div>
  )) : <em className="text-muted">{emptyText}</em>;

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h3 className="text-lg font-medium">{t("nui_menu.player_modal.ids.current_ids")}:</h3>
        {renderIds(idsOnline, "No identifiers online.")}
      </section>
      <section className="space-y-2">
        <h3 className="text-lg font-medium">{t("nui_menu.player_modal.ids.previous_ids")}:</h3>
        {renderIds(idsOffline, "No previous identifiers saved.")}
      </section>
      <section className="space-y-2">
        <h3 className="text-lg font-medium">{t("nui_menu.player_modal.ids.all_hwids")}:</h3>
        {allHwids.length
          ? <pre className="rounded-lg bg-surface-secondary p-3 text-xs break-all whitespace-pre-wrap text-muted select-text">{allHwids.join('\n')}</pre>
          : <em className="text-muted">No HWIDs saved.</em>}
      </section>
    </div>
  );
};

export default DialogIdView;
