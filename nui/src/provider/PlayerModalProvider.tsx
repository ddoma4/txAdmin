import React, {
  useContext,
  createContext,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import PlayerModal from "../components/PlayerModal/PlayerModal";
import { useSetDisableTab, useSetListenForExit } from "../state/keys.state";
import { useIsMenuVisible } from "../state/visibility.state";
import { fetchNui } from "../utils/fetchNui";
import { useSnackbar } from "./SnackbarProvider";
import { Dialog, Loading } from "../components/ui";
import {
  usePlayerModalVisibility,
  useSetPlayerModalTab,
} from "@nui/src/state/playerModal.state";
import { txAdminMenuPage, usePageValue } from "../state/page.state";

const PlayerContext = createContext<PlayerProviderCtx>({} as PlayerProviderCtx);

interface PlayerProviderCtx {
  closeMenu: () => void;
  showNoPerms: (opt: string) => void;
}

interface PlayerModalProviderProps {
  children: ReactNode;
}

export const PlayerModalProvider: React.FC<PlayerModalProviderProps> = ({
  children,
}) => {
  const [modalOpen, setModalOpen] = usePlayerModalVisibility();
  const setDisableTabNav = useSetDisableTab();
  const setListenForExit = useSetListenForExit();
  const { enqueueSnackbar } = useSnackbar();
  const [menuVisible, setMenuVisible] = useIsMenuVisible();
  const setTab = useSetPlayerModalTab();
  const curPage = usePageValue();

  useEffect(() => {
    setDisableTabNav(modalOpen);
    setListenForExit(!modalOpen);
    setTimeout(() => {
      if (!modalOpen) setTab(0);
    }, 500);
  }, [modalOpen]);

  // In case the modal is open when menu visibility is toggled
  // we need to close the modal as a result
  useEffect(() => {
    if (!menuVisible && modalOpen) setModalOpen(false);
  }, [menuVisible]);

  // Will close both the modal and set the menu to invisible
  const closeMenu = useCallback(() => {
    setModalOpen(false);
    setMenuVisible(false);
    fetchNui("closeMenu");
  }, []);

  const showNoPerms = useCallback((opt: string) => {
    enqueueSnackbar(`You do not have permissions for "${opt}"`, {
      variant: "error",
    });
  }, []);

  const handleClose = () => {
    if (curPage === txAdminMenuPage.PlayerModalOnly) {
      closeMenu();
    } else {
      setModalOpen(false);
    }
  }

  return (
    <PlayerContext.Provider
      value={{
        showNoPerms,
        closeMenu,
      }}
    >
      <Dialog isOpen={modalOpen} onClose={handleClose} className="h-[42rem] max-h-[85vh] sm:max-w-4xl">
        <React.Suspense fallback={<Loading />}>
          <PlayerModal onClose={handleClose} />
        </React.Suspense>
      </Dialog>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayerModalContext = () => useContext(PlayerContext);
