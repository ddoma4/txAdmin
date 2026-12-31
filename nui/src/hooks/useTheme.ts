import { useEffect } from "react";
import { DEFAULT_THEME, themeToCssVars, type AdminTheme } from "@shared/theme";
import { useIsMenuVisibleValue } from "../state/visibility.state";
import { fetchWebPipe } from "../utils/fetchWebPipe";

const applyTheme = (theme: AdminTheme) => {
  for (const [name, value] of Object.entries(themeToCssVars(theme))) {
    document.documentElement.style.setProperty(name, value);
  }
};
applyTheme(DEFAULT_THEME);

/** Uses the theme that the admin saved in txAdmin. Read again each time the menu opens, as it can change there. */
export const useTheme = () => {
  const isVisible = useIsMenuVisibleValue();
  useEffect(() => {
    if (!isVisible) return;
    fetchWebPipe<{ theme?: AdminTheme }>("/auth/self", { mockData: {} })
      .then((admin) => applyTheme(admin?.theme ?? DEFAULT_THEME))
      .catch(() => { }); //keeps the current one
  }, [isVisible]);
};
