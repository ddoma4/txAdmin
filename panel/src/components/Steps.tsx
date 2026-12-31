import { Check } from "./icons";
import { cn } from "@/lib/utils";

type StepsProps = {
    titles: string[];
    current: number;
    children: React.ReactNode;
}

/** A vertical list of steps, with the content under the current one */
export default function Steps({ titles, current, children }: StepsProps) {
    return (
        <ol className="space-y-4">
            {titles.map((title, index) => (
                <li key={index} aria-current={index === current ? 'step' : undefined}>
                    <div className={cn('flex items-center gap-3', index > current && 'text-muted')}>
                        <span className={cn(
                            'flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-medium',
                            index <= current ? 'bg-accent text-accent-foreground' : 'bg-default'
                        )}>
                            {index < current ? <Check className="size-3" /> : index + 1}
                        </span>
                        <span className={cn(index === current && 'font-semibold')}>{title}</span>
                    </div>
                    {index === current && <div className="mt-3 sm:ml-10">{children}</div>}
                </li>
            ))}
        </ol>
    );
}
