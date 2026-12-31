import React, { useState } from "react";
import { cn } from "@heroui/react";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "../ui";
import { useNuiEvent } from "../../hooks/useNuiEvent";
import { useTranslate } from "react-polyglot";


interface WarnInnerComp {
  message: string;
  warnedBy: string;
  isWarningNew: boolean;
  secsRemaining: number;
  resetCounter: number;
}

const WarnInnerComp: React.FC<WarnInnerComp> = ({
  message,
  warnedBy,
  isWarningNew,
  secsRemaining,
  resetCounter,
}) => {
  const t = useTranslate();
  const instructionFontSize = Math.min(1.5, 0.9 + resetCounter  * 0.15);

  const [iHead, iTail] = t("nui_warning.instruction", {
    key: "%R%",
    smart_count: secsRemaining,
  }).split("%R%", 2);

  return (<>
    <div className="max-w-3xl space-y-5 rounded-2xl border-3 border-dashed border-white p-8">
      <h1 className="flex items-center justify-center gap-4 text-5xl font-semibold">
        <Icon icon={faTriangleExclamation} className="size-10 text-warning" />
        {t("nui_warning.title")}
        <Icon icon={faTriangleExclamation} className="size-10 text-warning" />
      </h1>
      <p className="text-center text-2xl tracking-wide break-words">{message}</p>
      <p className="text-right text-sm tracking-wide">{t("nui_warning.warned_by")} {warnedBy}</p>
    </div>
    {!isWarningNew && <p className="text-center font-semibold tracking-wide">{t("nui_warning.stale_message")}</p>}
    <p style={{ fontSize: `${instructionFontSize}rem` }}>
      {iHead} <kbd className="rounded bg-white px-2 py-0.5 font-mono text-[1.25em] font-semibold text-[#5c0202]">{t("nui_warning.dismiss_key")}</kbd> {iTail}
    </p>
  </>);
};


export interface SetWarnOpenData {
  reason: string;
  warnedBy: string;
  isWarningNew: boolean;
}

const pulseSound = new Audio("sounds/warning_pulse.mp3");
const openSound = new Audio("sounds/warning_open.mp3");

export const WarnPage: React.FC = ({ }) => {
  const [isMiniBounce, setIsMiniBounce] = useState(false);

  const [isOpen, setIsOpen] = useState(false);
  const [warnData, setWarnData] = useState<SetWarnOpenData | null>(null);
  const [secsRemaining, setSecsRemaining] = useState(10);
  const [resetCounter, setResetCounter] = useState(0);

  useNuiEvent<SetWarnOpenData>("setWarnOpen", (warnData) => {
    setWarnData(warnData);
    setSecsRemaining(10);
    setResetCounter(0);
    setIsOpen(true);
    openSound.play();
  });

  useNuiEvent<number>("pulseWarning", (secsRemaining) => {
    setSecsRemaining(secsRemaining);
    setIsMiniBounce(true);
    pulseSound.play();
    setTimeout(() => {
      setIsMiniBounce(false);
    }, 500);
  });

  useNuiEvent("resetWarning", () => {
    setSecsRemaining(10);
    setResetCounter((prev) => prev + 1);
    pulseSound.pause();
    pulseSound.currentTime = 0;
    openSound.pause();
    openSound.currentTime = 0;
    openSound.play();
  });

  useNuiEvent("closeWarning", () => {
    setIsOpen(false);
    pulseSound.play();
  });

  //It stays rendered, so that it can fade out
  return (
    <div
      role="alert"
      aria-hidden={!isOpen}
      className={cn(
        "fixed inset-0 z-[calc(var(--z-index-overlay)+2)] flex flex-col items-center justify-center gap-5 bg-[#5c0202] text-white transition-opacity duration-300",
        isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        isMiniBounce && "animate-warn-pulse"
      )}
    >
      <WarnInnerComp
        message={warnData?.reason ?? ''}
        warnedBy={warnData?.warnedBy ?? ''}
        isWarningNew={warnData?.isWarningNew ?? true}
        secsRemaining={secsRemaining}
        resetCounter={resetCounter}
      />
    </div>
  );
};
