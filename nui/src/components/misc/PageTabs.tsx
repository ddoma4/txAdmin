import React, { useCallback } from "react";
import { Tabs } from "@heroui/react";
import { usePage } from "../../state/page.state";
import { useKey } from "../../hooks/useKey";
import { useTabDisabledValue } from "../../state/keys.state";
import { useIsMenuVisibleValue } from "../../state/visibility.state";
import { useServerCtxValue } from "../../state/server.state";

const pages = ["Main", "Players", "txAdmin"];

export const PageTabs: React.FC = () => {
  const [page, setPage] = usePage();
  const tabDisabled = useTabDisabledValue();
  const visible = useIsMenuVisibleValue();
  const serverCtx = useServerCtxValue();

  const handleTabPress = useCallback(() => {
    if (tabDisabled || !visible) return;
    setPage((prevState) => (prevState + 1 > 2 ? 0 : prevState + 1));
  }, [tabDisabled, visible]);

  useKey(serverCtx.switchPageKey, handleTabPress);

  return (
    <Tabs
      selectedKey={String(page)}
      onSelectionChange={(key) => {
        setPage(Number(key));
        //The arrow keys are for the list of options, and a focused tab would also use them
        (document.activeElement as HTMLElement | null)?.blur();
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List aria-label="Pages">
          {pages.map((title, index) => (
            <Tabs.Tab key={title} id={String(index)}>{title}<Tabs.Indicator /></Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
};
