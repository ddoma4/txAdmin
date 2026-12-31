import React from "react";
import { PageTabs } from "@nui/src/components/misc/PageTabs";
import { txAdminMenuPage, usePageValue } from "@nui/src/state/page.state";
import { MainPageList } from "@nui/src/components/MainPage/MainPageList";
import { useServerCtxValue } from "@nui/src/state/server.state";

export const MenuRootContent: React.FC = React.memo(() => {
  const serverCtx = useServerCtxValue();
  const curPage = usePageValue();

  return (
    <div className="tx-panel flex w-92 flex-col gap-2 p-2">
      <h1 className="truncate px-3 pt-2 text-base font-semibold">{serverCtx.projectName || "Admin menu"}</h1>
      <PageTabs />
      {curPage === txAdminMenuPage.Main && <MainPageList />}
    </div>
  );
});
