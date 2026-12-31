import { Radio } from "@heroui/react";
import { DynamicNewBadge } from "./DynamicNewBadge";


type BigRadioItemProps = {
    value: string;
    title: string;
    desc: React.ReactNode;
    newOptionBadgeFeatName?: string;
    disableReason?: string | null;
}

/** A radio option with a description. Needs to be inside of a HeroUI RadioGroup. */
export default function BigRadioItem(props: BigRadioItemProps) {
    return (
        <Radio
            value={props.value}
            isDisabled={Boolean(props.disableReason)}
            className="w-full rounded-lg border p-3 hover:bg-surface-hover data-[selected=true]:border-accent data-[selected=true]:bg-surface-secondary"
        >
            <Radio.Content className="flex w-full items-center gap-3">
                <Radio.Control><Radio.Indicator /></Radio.Control>
                <span className="space-y-1">
                    <span className="flex items-center gap-2">
                        <span className="font-bold">{props.title}</span>
                        {props.newOptionBadgeFeatName && (
                            <DynamicNewBadge
                                featName={props.newOptionBadgeFeatName}
                                className="pb-1 pt-0.5"
                                size="md"
                                durationDays={28} //4 weeks
                            />
                        )}
                    </span>
                    <span className="block text-sm text-muted">{props.desc}</span>
                    {props.disableReason && (
                        <span className="block text-sm text-warning-inline">{props.disableReason}</span>
                    )}
                </span>
            </Radio.Content>
        </Radio>
    )
}
