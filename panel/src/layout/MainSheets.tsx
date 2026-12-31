import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useGlobalMenuSheet, usePlayerlistSheet } from "@/hooks/sheets";
import Navigation from "./Navigation";
import ServerPanel from "./ServerPanel";


export default function MainSheets() {
    const menu = useGlobalMenuSheet();
    const server = usePlayerlistSheet();
    return <>
        <Sheet open={menu.isSheetOpen} onOpenChange={menu.setIsSheetOpen}>
            <SheetContent side="left" className="w-72 p-0" aria-label="Menu"><Navigation /></SheetContent>
        </Sheet>
        <Sheet open={server.isSheetOpen} onOpenChange={server.setIsSheetOpen}>
            <SheetContent side="right" className="w-80 p-0" aria-label="Server and players"><ServerPanel isSheet /></SheetContent>
        </Sheet>
    </>;
}
