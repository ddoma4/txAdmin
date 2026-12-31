import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Button, Input, Modal, TextArea } from "@heroui/react";
import { useKeyboardNavContext } from "./KeyboardNavProvider";
import { useSnackbar } from "./SnackbarProvider";
import { useTranslate } from "react-polyglot";
import { useSetDisableTab, useSetListenForExit } from "../state/keys.state";
import { txAdminMenuPage, usePageValue } from "../state/page.state";
import { Dialog } from "../components/ui";

interface InputDialogProps {
  title: string;
  description: string;
  placeholder: string;
  onSubmit: (inputValue: string) => void;
  isMultiline?: boolean;
  suggestions?: string[]
}

interface DialogProviderContext {
  openDialog: (dialogProps: InputDialogProps) => void;
  closeDialog: () => void;
  isDialogOpen: boolean;
}

const DialogContext = createContext<DialogProviderContext>({} as DialogProviderContext);

const defaultDialogState = {
  description: "This is the default description for whatever",
  placeholder: "This is the default placeholder...",
  onSubmit: () => {},
  title: "Dialog Title",
};

interface DialogProviderProps {
  children: ReactNode;
}

export const DialogProvider: React.FC<DialogProviderProps> = ({ children }) => {
  const [canSubmit, setCanSubmit] = useState(true);

  const setDisableTabs = useSetDisableTab();
  const { setDisabledKeyNav } = useKeyboardNavContext();
  const setListenForExit = useSetListenForExit();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogProps, setDialogProps] =
    useState<InputDialogProps>(defaultDialogState);
  const [dialogInputVal, setDialogInputVal] = useState<string>("");
  const { enqueueSnackbar } = useSnackbar();
  const curPage = usePageValue();
  const t = useTranslate();

  useEffect(() => {
    if (curPage === txAdminMenuPage.Main) {
      setDisabledKeyNav(dialogOpen);
      setDisableTabs(dialogOpen);
    }
  }, [dialogOpen, setDisabledKeyNav, setDisableTabs]);

  const handleDialogSubmit = (suggested?: string) => {
    if (!canSubmit) return;

    const input = suggested ?? dialogInputVal;
    if (!input.trim()) {
      return enqueueSnackbar(t("nui_menu.misc.dialog_empty_input"), {
        variant: "error",
      });
    }

    dialogProps.onSubmit(input);
    setCanSubmit(false);

    setListenForExit(true);
    setDialogOpen(false);
  };

  const openDialog = useCallback((dialogProps: InputDialogProps) => {
    setDialogProps(dialogProps);
    setDialogInputVal("");
    setCanSubmit(true);
    setDialogOpen(true);
    setListenForExit(false);
  }, []);

  const handleDialogClose = useCallback(() => {
    setDialogOpen(false);
    setListenForExit(true);
  }, []);

  return (
    <DialogContext.Provider
      value={{
        openDialog,
        closeDialog: handleDialogClose,
        isDialogOpen: dialogOpen,
      }}
    >
      <Dialog isOpen={dialogOpen} onClose={handleDialogClose} className="sm:max-w-xl">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            handleDialogSubmit();
          }}
        >
          <Modal.Header>
            <Modal.Heading>{dialogProps.title}</Modal.Heading>
          </Modal.Header>
          <p className="text-sm text-muted">{dialogProps.description}</p>
          {dialogProps.isMultiline ? (
            <TextArea
              autoFocus variant="secondary" className="w-full" aria-label={dialogProps.title} rows={4}
              placeholder={dialogProps.placeholder}
              value={dialogInputVal} onChange={(e) => setDialogInputVal(e.target.value)}
            />
          ) : (
            <Input
              autoFocus variant="secondary" className="w-full" aria-label={dialogProps.title}
              placeholder={dialogProps.placeholder}
              value={dialogInputVal} onChange={(e) => setDialogInputVal(e.target.value)}
            />
          )}
          <Modal.Footer className="flex-wrap justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {dialogProps.suggestions?.map((suggestion) => (
                <Button key={suggestion} size="sm" variant="tertiary" onPress={() => handleDialogSubmit(suggestion)}>
                  {suggestion}
                </Button>
              ))}
            </div>
            <div className="ml-auto flex gap-2">
              <Button variant="tertiary" onPress={handleDialogClose}>{t("nui_menu.common.cancel")}</Button>
              <Button type="submit">{t("nui_menu.common.submit")}</Button>
            </div>
          </Modal.Footer>
        </form>
      </Dialog>
      {children}
    </DialogContext.Provider>
  );
};

export const useDialogContext = () =>
  useContext(DialogContext);
