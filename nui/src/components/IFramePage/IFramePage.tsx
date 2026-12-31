import React, { useEffect } from "react";
import { cn } from "@heroui/react";
import { IFramePostData, useIFrameCtx } from "../../provider/IFrameProvider";
import { debugLog } from "../../utils/debugLog";
import { usePermissionsValue } from "../../state/permissions.state";

export const IFramePage: React.FC<{ visible: boolean }> = ({ visible }) => {
  const { fullFrameSrc, handleChildPost } = useIFrameCtx();
  const userPerms = usePermissionsValue();

  // We will only use the provider's src value if the permissions
  // have been successfully fetched
  const trueFrameSource = Boolean(userPerms) ? fullFrameSrc : "about:blank";

  // Handles listening for postMessage requests from iFrame
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data: IFramePostData =
        typeof event.data === "string" ? JSON.parse(event.data) : event.data;

      if (!data?.__isFromChild) return;

      debugLog("Post from iFrame", data);

      handleChildPost(data);
    };

    window.addEventListener("message", handler);

    return () => window.removeEventListener("message", handler);
  }, [handleChildPost]);

  return (
    <div className={cn("tx-panel mt-4 mb-18 h-full overflow-hidden", !visible && "hidden")}>
      {visible && <iframe title="txAdmin" src={trueFrameSource} className="h-full w-full border-0" />}
    </div>
  );
};
