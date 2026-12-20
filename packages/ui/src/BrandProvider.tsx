import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { initBrandUI } from '@codepawlhq/theme/brand.js';
import { initSiteShell } from '@codepawlhq/theme/site-shell.js';

export type BrandThemeMode = 'light' | 'dark' | 'system';

interface BrandThemeContextValue {
  theme: BrandThemeMode;
  setTheme: (nextTheme: BrandThemeMode) => void;
}

const BrandThemeContext = createContext<BrandThemeContextValue>({
  theme: 'system',
  setTheme: () => {},
});

export interface BrandProviderProps {
  children: ReactNode;
  defaultTheme?: BrandThemeMode;
  enableSiteShell?: boolean;
}

export function BrandProvider({
  children,
  defaultTheme = 'system',
  enableSiteShell = false,
}: BrandProviderProps) {
  const [theme, setTheme] = useState<BrandThemeMode>(defaultTheme);

  useEffect(() => {
    const root = document.documentElement;
    document.body.classList.add('brand');
    if (theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    initBrandUI(document);
    if (enableSiteShell) {
      return initSiteShell();
    }
    return undefined;
  }, [enableSiteShell]);

  return (
    <BrandThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </BrandThemeContext.Provider>
  );
}

export function useBrandTheme(): BrandThemeContextValue {
  return useContext(BrandThemeContext);
}
