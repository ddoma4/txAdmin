import { useState } from "react";
import { ColorSwatchPicker, Label, Slider } from "@heroui/react";
import { useAtom } from "jotai";
import { themeDialogOpenAtom } from "@/hooks/dialogs";
import { useTheme } from "@/hooks/theme";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RotateCcwIcon } from "@/components/icons";
import { txToast } from "@/components/TxToaster";
import { type AdminTheme, DEFAULT_THEME, THEME_ACCENTS, THEME_MAX_RADIUS } from "@shared/theme";


/** Changes show at once, and are saved when the dialog closes. */
export default function ThemeDialog() {
    const [isOpen, setIsOpen] = useAtom(themeDialogOpenAtom);
    const { theme, setTheme, saveTheme } = useTheme();
    const [isChanged, setIsChanged] = useState(false);

    const change = (changes: Partial<AdminTheme>) => {
        setIsChanged(true);
        setTheme({ ...theme, ...changes });
    }
    const close = () => {
        setIsOpen(false);
        if (!isChanged) return;
        setIsChanged(false);
        saveTheme(theme).catch((error) => txToast.error({ title: 'Could not save the theme', msg: error.message }));
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => { if (!open) close() }}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Theme</DialogTitle>
                    <DialogDescription>Only changes how it looks for you, on every device and in the game.</DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
                        <span className="text-sm font-medium">Accent color</span>
                        <ColorSwatchPicker
                            aria-label="Accent color"
                            value={theme.accent}
                            onChange={(color) => change({ accent: color.toString('hex').toLowerCase() })}
                        >
                            {[...new Set([...THEME_ACCENTS, theme.accent])].map((color) => (
                                <ColorSwatchPicker.Item key={color} color={color}>
                                    <ColorSwatchPicker.Swatch />
                                    <ColorSwatchPicker.Indicator />
                                </ColorSwatchPicker.Item>
                            ))}
                        </ColorSwatchPicker>
                        <label className="flex items-center gap-3 text-sm text-muted">
                            <input
                                type="color"
                                className="h-8 w-14 cursor-pointer rounded-md border bg-surface-secondary p-1"
                                value={theme.accent}
                                onChange={(e) => change({ accent: e.target.value })}
                            />
                            Custom color
                        </label>
                    </div>
                    <Slider
                        className="w-full"
                        value={theme.radius}
                        minValue={0}
                        maxValue={THEME_MAX_RADIUS}
                        onChange={(radius) => change({ radius: radius as number })}
                    >
                        <Label>Corner radius</Label>
                        <Slider.Output className="tabular-nums">{theme.radius}px</Slider.Output>
                        <Slider.Track><Slider.Fill /><Slider.Thumb /></Slider.Track>
                    </Slider>
                </div>
                <DialogFooter>
                    <Button variant="muted" onClick={() => change(DEFAULT_THEME)}>
                        <RotateCcwIcon /> Reset
                    </Button>
                    <Button onClick={close}>Done</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
