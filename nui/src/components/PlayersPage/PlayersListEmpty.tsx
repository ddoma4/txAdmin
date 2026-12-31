import React from "react";
import { useTranslate } from "react-polyglot";
import { EmptyMessage } from "../ui";

export const PlayersListEmpty: React.FC = () => {
  const t = useTranslate();
  return <EmptyMessage>{t("nui_menu.page_players.misc.zero_players")}</EmptyMessage>;
};
