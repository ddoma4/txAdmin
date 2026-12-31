import { Loader2Icon } from "@/components/icons";

type GenericSpinnerProps = {
    msg?: string;
}
export default function GenericSpinner({ msg }: GenericSpinnerProps) {
    return <div className="flex items-center gap-1 text-xl leading-relaxed text-muted">
        <Loader2Icon className="inline animate-spin h-5" /> {msg}
    </div>;
}
