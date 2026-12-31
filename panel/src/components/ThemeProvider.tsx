import { useApplyTheme } from "@/hooks/theme";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    useApplyTheme();
    return <>{children}</>;
}
