import React from "react";
import { useTranslate } from "react-polyglot";
import { EmptyMessage } from "../../ui";

export const PlayerModalHasError: React.FC<{ msg: string }> = ({ msg }) => {
  const t = useTranslate();
  return (
    <EmptyMessage>
      {t("nui_menu.player_modal.misc.error")}
      <code className="text-sm text-danger">{msg}</code>
    </EmptyMessage>
  );
};
