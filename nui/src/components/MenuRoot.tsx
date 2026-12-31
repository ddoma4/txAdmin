import React from "react";
import { cn } from "@heroui/react";
import { PlayersPage } from "./PlayersPage/PlayersPage";
import { IFramePage } from "./IFramePage/IFramePage";
import { txAdminMenuPage, usePageValue } from "../state/page.state";
import { useHudListenersService } from "../hooks/useHudListenersService";
import { HelpTooltip } from "./misc/HelpTooltip";
import { useServerCtxValue } from "../state/server.state";
import { MenuRootContent } from "@nui/src/components/MenuRootContent";


const MenuRoot: React.FC = () => {
  // We need to mount this here so we can get access to
  // the translation context
  useHudListenersService();
  const curPage = usePageValue();
  const serverCtx = useServerCtxValue()

  if (curPage === txAdminMenuPage.PlayerModalOnly) return null;
  return (
    <>
      <div className={cn("relative w-fit", serverCtx.alignRight && "self-end")}>
        <MenuRootContent />
        <HelpTooltip />
      </div>
      <PlayersPage visible={curPage === txAdminMenuPage.Players} />
      <IFramePage visible={curPage === txAdminMenuPage.IFrame} />
    </>
  );
};

export default MenuRoot;
