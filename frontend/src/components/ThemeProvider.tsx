import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ReactNode } from "react";

interface ThemeProviderProps {
    children: ReactNode;
    defaultTheme?: string;
    enableSystem?: boolean;
    attribute?: string;
}

export const ThemeProvider = ({
    children,
    defaultTheme = "system",
    enableSystem = true,
    attribute = "class",
}: ThemeProviderProps) => {
    return (
        <NextThemesProvider
            attribute={attribute}
            defaultTheme={defaultTheme}
            enableSystem={enableSystem}
            disableTransitionOnChange
        >
            {children}
        </NextThemesProvider>
    );
};
