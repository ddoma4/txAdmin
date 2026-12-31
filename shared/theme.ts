/**
 * The theme that each admin picks. Used by the panel, the in-game menu and the server, so no DOM or node here.
 */
export type AdminTheme = {
    accent: string; //#rrggbb
    radius: number; //px
}

export const THEME_ACCENTS = ['#0485f7', '#7c5cff', '#d946ef', '#e5484d', '#f76b15', '#e2a336', '#30a46c', '#12a594'];
export const THEME_MAX_RADIUS = 16;
export const DEFAULT_THEME: AdminTheme = { accent: THEME_ACCENTS[0], radius: 8 };

/** Black or white text, whichever reads better on a #rrggbb background. */
export const contrastText = (hex: string) => {
    const channel = (i: number) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
    // White is kept a little longer than strict contrast suggests, as HeroUI does with its blue accent.
    return luminance > 0.36 ? '#18181b' : '#fcfcfc';
}

/** The CSS variables of HeroUI that a theme sets. */
export const themeToCssVars = ({ accent, radius }: AdminTheme) => ({
    '--accent': accent,
    '--accent-foreground': contrastText(accent),
    '--radius': `${radius / 16}rem`,
});
