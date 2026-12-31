import React from "react";
import { createRoot } from "react-dom/client";
import MenuWrapper from "./MenuWrapper";
import "./index.css";
import { KeyboardNavProvider } from "./provider/KeyboardNavProvider";
import { Snackbars } from "./provider/SnackbarProvider";
import { registerDebugFunctions } from "./utils/registerDebugFunctions";
import { useNuiEvent } from "./hooks/useNuiEvent";
import { useIsRedm } from "./state/isRedm.state";
import { useTheme } from "./hooks/useTheme";

registerDebugFunctions();

const App = () => {
  const [, setIsRedm] = useIsRedm();
  useTheme();

  useNuiEvent<string>("setGameName", (gameName: string) => {
    setIsRedm(gameName === 'redm')
  });

  return (
    <KeyboardNavProvider>
      <React.Suspense fallback={<></>}>
        <MenuWrapper />
      </React.Suspense>
      <Snackbars />
    </KeyboardNavProvider>
  )
}

createRoot(document.getElementById("root")!).render(<App />);
