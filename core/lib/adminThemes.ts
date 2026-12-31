const modulename = 'AdminThemes';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import { z } from 'zod';
import { txHostConfig } from '@core/globalData';
import { THEME_MAX_RADIUS, type AdminTheme } from '@shared/theme';
import consoleFactory from '@lib/console';
const console = consoleFactory(modulename);


export const adminThemeSchema = z.object({
    //only this format, as the value ends up in CSS
    accent: z.string().regex(/^#[0-9a-f]{6}$/i),
    radius: z.number().int().min(0).max(THEME_MAX_RADIUS),
}) satisfies z.ZodType<AdminTheme>;
const themesFileSchema = z.record(adminThemeSchema);

const getFilePath = () => txHostConfig.dataSubPath('adminThemes.json');
let themes: Map<string, AdminTheme> | undefined;

const loadThemes = () => {
    try {
        const parsed = JSON.parse(fs.readFileSync(getFilePath(), 'utf8'));
        return new Map(Object.entries(themesFileSchema.parse(parsed)));
    } catch (error) {
        if ((error as any).code !== 'ENOENT') {
            console.warn(`Failed to load the admin themes, using the default: ${(error as Error).message}`);
        }
        return new Map<string, AdminTheme>();
    }
}

export const getAdminTheme = (adminName: string) => {
    themes ??= loadThemes();
    return themes.get(adminName);
}

export const saveAdminTheme = async (adminName: string, theme: AdminTheme) => {
    themes ??= loadThemes();
    themes.set(adminName, theme);
    await fsp.writeFile(getFilePath(), JSON.stringify(Object.fromEntries(themes), null, 2));
}
