import { cn } from "@/lib/utils";
import { Avatar as HeroAvatar } from "@heroui/react";


type ServerIconProps = {
    serverName?: string;
    gameName?: string;
    iconFilename?: string;
    className?: string;
    extraClasses?: string;
};

export function ServerIcon({ serverName, gameName, iconFilename, className, extraClasses }: ServerIconProps) {
    let fallbackUrl: string;
    if (gameName === 'fivem') {
        fallbackUrl = '/img/fivem-server-icon.png';
    } else if (gameName === 'redm') {
        fallbackUrl = '/img/redm-server-icon.png';
    } else {
        fallbackUrl = '/img/unknown-server-icon.png';
    }

    let iconUrl = fallbackUrl;
    if (iconFilename && /^icon-([a-f0-9]{16})\.png$/.test(iconFilename)) {
        iconUrl = `/.runtime/${iconFilename}`;
    }
    
    return (
        <HeroAvatar className={cn(className, extraClasses)}>
            <HeroAvatar.Image
                src={iconUrl}
                alt={serverName}
            />
            <HeroAvatar.Fallback className="rounded-[inherit]">
                <img src={fallbackUrl} alt="" className="aspect-square h-full w-full" />
            </HeroAvatar.Fallback>
        </HeroAvatar>
    );
}

export function LargeServerIcon(props: Omit<ServerIconProps, 'extraClasses'>) {
    return <ServerIcon {...props} extraClasses="size-14 xs:size-16 rounded-md" />;
}
