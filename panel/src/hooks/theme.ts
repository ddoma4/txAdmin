import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { type AdminTheme, DEFAULT_THEME, themeToCssVars } from '@shared/theme';
import { authDataAtom } from './auth';
import { useBackendApi } from './fetch';
import type { GenericApiOkResp } from '@shared/genericApiTypes';


const applyTheme = (theme: AdminTheme) => {
    for (const [name, value] of Object.entries(themeToCssVars(theme))) {
        document.documentElement.style.setProperty(name, value);
    }
}

//Before the first render, so that the page does not start in another color
applyTheme((window.txConsts.preAuth && window.txConsts.preAuth.theme) || DEFAULT_THEME);

/**
 * The theme of the admin that is logged in. It is saved on the server, so it follows the admin to any device.
 */
export const useTheme = () => {
    const authData = useAtomValue(authDataAtom);
    const setAuthData = useSetAtom(authDataAtom);
    const saveThemeApi = useBackendApi<GenericApiOkResp, AdminTheme>({
        method: 'POST',
        path: '/auth/theme',
        throwGenericErrors: true,
    });

    return {
        theme: (authData && authData.theme) || DEFAULT_THEME,
        setTheme: (theme: AdminTheme) => setAuthData((curr) => curr && { ...curr, theme }),
        saveTheme: (theme: AdminTheme) => saveThemeApi({ data: theme }),
    }
}

/** Keeps the page in the theme of whoever is logged in */
export const useApplyTheme = () => {
    const { theme } = useTheme();
    useEffect(() => applyTheme(theme), [theme.accent, theme.radius]);
}
