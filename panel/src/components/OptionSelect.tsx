import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

type OptionSelectProps = {
    id: string;
    label: string;
    /** [value, label] - the value `all` is shown as dangerous */
    options: readonly (readonly [string, string])[];
    value: string;
    onChange: (value: string) => void;
    children: React.ReactNode;
}

export default function OptionSelect({ id, label, options, value, onChange, children }: OptionSelectProps) {
    return (
        <div className="grid gap-1.5 sm:grid-cols-[8rem_1fr]">
            <Label htmlFor={id} className="pt-2">{label}</Label>
            <div className="flex min-w-0 flex-col gap-1.5">
                <Select value={value} onValueChange={onChange}>
                    <SelectTrigger id={id} className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        {options.map(([value, label]) => (
                            <SelectItem key={value} value={value} className={value === 'all' ? 'font-bold text-danger' : undefined}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <p className="text-sm text-muted">{children}</p>
            </div>
        </div>
    );
}
