import React from "react";
import { PageTabs } from "@nui/src/components/misc/PageTabs";
import { txAdminMenuPage, usePageValue } from "@nui/src/state/page.state";
import { MainPageList } from "@nui/src/components/MainPage/MainPageList";
import { useServerCtxValue } from "@nui/src/state/server.state";
import { useIsRedmValue } from "@nui/src/state/isRedm.state";

export const MenuRootContent: React.FC = React.memo(() => {
  const isRedm = useIsRedmValue();
  const serverCtx = useServerCtxValue();
  const curPage = usePageValue();

  return (
    <div className="tx-panel flex w-82 flex-col gap-3 p-4">
      <div className="flex items-end justify-between px-1">
        <img src={`images/${isRedm ? "txadmin-redm.png" : "txadmin.png"}`} alt="txAdmin" className="h-12" />
        <span className="text-xs text-muted">v{serverCtx.txAdminVersion}</span>
      </div>
      <PageTabs />
      {curPage === txAdminMenuPage.Main && <MainPageList />}
    </div>
  );
});
