import { SquareTerminalIcon } from "@/components/icons";
import { Settings } from "@/components/icons";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import type { LiveConsoleOptionsPopoverProps } from "./OptionsPopover";
import LiveConsoleOptionsPopover from "./OptionsPopover";
import { DynamicNewBadge } from "@/components/DynamicNewBadge";
import { useState } from "react";
import { useContentRefresh } from "@/hooks/pages";


export default function LiveConsoleHeader(popoverProps: Omit<LiveConsoleOptionsPopoverProps, 'setHasPendingRefresh'>) {
    const [hasPendingRefresh, setHasPendingRefresh] = useState(false);
    const refreshPage = useContentRefresh();

    return (
        <div className="flex flex-col shrink px-1 sm:px-4 py-2 space-y-4 border-b">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <SquareTerminalIcon className="w-4 h-4 text-green-500" />
                    <p className="text-sm font-medium">Live Console</p>
                </div>

                <div className="flex items-center space-x-1">
                    <Popover onOpenChange={(state) => {
                        if (!state && hasPendingRefresh) {
                            refreshPage();
                            setHasPendingRefresh(false);
                        }
                    }}>
                        {/* FIXME:NEXT:UPDATE remove */}
                        <DynamicNewBadge featName="liveConsoleOptions" size="md" />
                        <PopoverTrigger asChild>
                            <button className="p-2 hover:bg-accent rounded-md">
                                <Settings className="w-4 h-4" />
                            </button>
                        </PopoverTrigger>
                        <LiveConsoleOptionsPopover
                            options={popoverProps.options}
                            setOptions={popoverProps.setOptions}
                            setHasPendingRefresh={setHasPendingRefresh}
                        />
                    </Popover>
                </div>
            </div>
        </div>
    )
}
