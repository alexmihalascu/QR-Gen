import type { JSX } from 'react';
import React, { createContext, useContext, useEffect } from 'react';
import { Theme } from '@mui/material/styles';
import { ThemeProvider as MUIThemeProvider } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import useLocalStorage from '../hooks/useLocalStorage';
import { lightTheme, darkTheme } from '../theme';

interface ThemeContextValue {
  mode: 'light' | 'dark' | 'system';
  toggleTheme: () => void;
  theme: Theme;
  systemTheme: 'dark' | 'light';
  actualTheme: 'dark' | 'light';
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }): JSX.Element => {
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  const [mode, setMode] = useLocalStorage<'light' | 'dark' | 'system'>('theme', 'system');

  const actualTheme: 'dark' | 'light' = mode === 'system'
    ? (prefersDarkMode ? 'dark' : 'light')
    : mode;

  const theme = actualTheme === 'dark' ? darkTheme : lightTheme;

  const toggleTheme = (): void => {
    setMode(prev => {
      if (prev === 'system') return prefersDarkMode ? 'light' : 'dark';
      if (prev === 'light') return 'dark';
      return 'light';
    });
  };

  useEffect(() => {
    if (mode === 'system') {
      document.documentElement.setAttribute('data-theme', prefersDarkMode ? 'dark' : 'light');
    }
  }, [prefersDarkMode, mode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', actualTheme);
  }, [actualTheme]);

  return (
    <ThemeContext.Provider value={{
      mode,
      toggleTheme,
      theme,
      systemTheme: prefersDarkMode ? 'dark' : 'light',
      actualTheme
    }}>
      <MUIThemeProvider theme={theme}>
        {children}
      </MUIThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useThemeContext = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};
