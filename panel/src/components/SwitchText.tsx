import { Switch, type SwitchProps } from "./ui/switch";

//The colors that differ from the ones of HeroUI: [when checked, when unchecked]
const variants = {
    default: [undefined, undefined],
    checkedGreen: ['--success', undefined],
    checkedYellow: ['--warning', undefined],
    checkedRed: ['--danger', undefined],
    uncheckedGreen: ['--default', '--success'],
    uncheckedYellow: ['--default', '--warning'],
    uncheckedRed: ['--default', '--danger'],
    redGreen: ['--success', '--danger'],
    greenRed: ['--danger', '--success'],
} as const;

type SwitchTextProps = Omit<SwitchProps, 'children' | 'style'> & {
    checkedLabel: string;
    uncheckedLabel: string;
    variant?: keyof typeof variants;
};

export default function SwitchText({ checkedLabel, uncheckedLabel, variant = 'default', ...props }: SwitchTextProps) {
    const [checked, unchecked] = variants[variant];
    return (
        <Switch
            style={{
                ...(checked && {
                    '--switch-control-bg-checked': `var(${checked})`,
                    '--switch-control-bg-checked-hover': `var(${checked}-hover)`,
                }),
                ...(unchecked && {
                    '--switch-control-bg': `var(${unchecked})`,
                    '--switch-control-bg-hover': `var(${unchecked}-hover)`,
                }),
            } as React.CSSProperties}
            {...props}
        >
            <span className="text-sm font-medium leading-none tracking-wide text-muted select-none">
                {props.checked ? checkedLabel : uncheckedLabel}
            </span>
        </Switch>
    )
}
