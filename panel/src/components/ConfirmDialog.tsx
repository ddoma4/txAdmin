import { AlertDialog } from "@heroui/react";
import { useCloseConfirmDialog, useConfirmDialogState } from "@/hooks/dialogs";
import { Button } from "./ui/button";


export default function ConfirmDialog() {
    const dialogState = useConfirmDialogState();
    const closeDialog = useCloseConfirmDialog();

    const handleCancel = () => {
        if (!dialogState.isOpen) return;
        closeDialog();
        dialogState.onCancel?.();
    }

    const handleConfirm = () => {
        if (!dialogState.isOpen) return;
        closeDialog();
        dialogState.onConfirm();
    }

    return (
        <AlertDialog.Backdrop
            isOpen={dialogState.isOpen}
            onOpenChange={(open) => { if (!open) handleCancel() }}
            isDismissable
            isKeyboardDismissDisabled={false}
        >
            <AlertDialog.Container placement="center">
                <AlertDialog.Dialog className="sm:max-w-lg">
                    <AlertDialog.Header>
                        <AlertDialog.Heading className="attempt-word-wrap">{dialogState.title}</AlertDialog.Heading>
                    </AlertDialog.Header>
                    <AlertDialog.Body className="text-sm text-muted">{dialogState.message}</AlertDialog.Body>
                    <AlertDialog.Footer>
                        <Button variant="muted" onClick={handleCancel}>
                            {dialogState.cancelLabel ?? 'Cancel'}
                        </Button>
                        <Button
                            autoFocus
                            variant={dialogState.confirmBtnVariant ?? 'destructive'}
                            onClick={handleConfirm}
                            onKeyDown={(e) => { if (e.key === 'Backspace') handleCancel() }}
                        >
                            {dialogState.actionLabel ?? 'Continue'}
                        </Button>
                    </AlertDialog.Footer>
                </AlertDialog.Dialog>
            </AlertDialog.Container>
        </AlertDialog.Backdrop>
    );
}
