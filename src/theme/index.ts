import { alpha, createTheme } from '@mui/material';

declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    glass: true;
  }
}

const baseTheme = {
  breakpoints: {
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: "'Space Grotesk Variable', 'Space Grotesk', 'Segoe UI', sans-serif",
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
    h1: {
      fontWeight: 800,
      fontSize: 'clamp(1.6rem, 4vw, 2.2rem)',
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontWeight: 700,
      fontSize: 'clamp(1.3rem, 3vw, 1.7rem)',
      lineHeight: 1.3,
      letterSpacing: '-0.015em',
    },
    h3: {
      fontWeight: 700,
      fontSize: 'clamp(1.05rem, 2.4vw, 1.25rem)',
      lineHeight: 1.35,
      letterSpacing: '-0.01em',
    },
    h4: {
      fontWeight: 600,
      fontSize: 'clamp(1rem, 2.2vw, 1.1rem)',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 600,
      fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
      lineHeight: 1.4,
    },
    h6: {
      fontWeight: 600,
      fontSize: 'clamp(0.9rem, 2vw, 1.05rem)',
      lineHeight: 1.5,
    },
    subtitle1: {
      fontWeight: 500,
      fontSize: '1.125rem',
      lineHeight: 1.5,
    },
    subtitle2: {
      fontWeight: 500,
      fontSize: '0.875rem',
      lineHeight: 1.57,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.57,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': {
          fontFamily: "'Space Grotesk Variable', 'Space Grotesk', 'Segoe UI', sans-serif",
        },
        body: {
          transition: 'background-color 0.25s, color 0.25s',
          minHeight: '100vh',
          fontFeatureSettings: '"cv11", "ss01"',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        root: ({ theme }: { theme: any }) => ({
          backgroundImage: 'none',
          backgroundColor: alpha(
            theme.palette.background.paper,
            theme.palette.mode === 'dark' ? 0.82 : 0.92
          ),
          border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.3 : 0.7)}`,
          backdropFilter: 'blur(10px)',
          transition: theme.transitions.create(['background-color', 'box-shadow', 'border-color']),
        }),
      },
      variants: [
        {
          props: { variant: 'glass' as const },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          style: ({ theme }: { theme: any }) => ({
            background: alpha(theme.palette.background.paper, 0.7),
            backdropFilter: 'blur(16px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }),
        },
      ],
    },
    MuiButton: {
      styleOverrides: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        root: ({ theme }: { theme: any }) => ({
          textTransform: 'none' as const,
          fontWeight: 600,
          borderRadius: 14,
          paddingInline: theme.spacing(2.2),
          letterSpacing: '0.01em',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        root: ({ theme }: { theme: any }) => ({
          borderRadius: 14,
          backgroundColor: alpha(theme.palette.background.paper, 0.85),
          backdropFilter: 'blur(8px)',
          transition: theme.transitions.create(['background-color', 'box-shadow', 'border-color']),
          '&:hover': {
            backgroundColor: theme.palette.background.paper,
          },
          '&.Mui-focused': {
            backgroundColor: theme.palette.background.paper,
            boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.25)}`,
          },
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        root: ({ theme }: { theme: any }) => ({
          borderRadius: 12,
          fontWeight: 600,
          letterSpacing: '0.01em',
          borderColor: alpha(theme.palette.divider, 0.7),
        }),
      },
    },
  },
};

export const lightTheme = createTheme({
  ...baseTheme,
  palette: {
    mode: 'light',
    primary: {
      main: '#0f766e',
      dark: '#115e59',
      light: '#2dd4bf',
    },
    secondary: {
      main: '#f97316',
      dark: '#c2410c',
      light: '#fdba74',
    },
    background: {
      default: '#f5f7f8',
      paper: '#ffffff',
    },
    text: {
      primary: '#0f172a',
      secondary: '#334155',
    },
  },
});

export const darkTheme = createTheme({
  ...baseTheme,
  palette: {
    mode: 'dark',
    primary: {
      main: '#34d399',
      dark: '#10b981',
      light: '#6ee7b7',
    },
    secondary: {
      main: '#fb923c',
      dark: '#ea580c',
      light: '#fdba74',
    },
    background: {
      default: '#090f1e',
      paper: '#111a2f',
    },
    text: {
      primary: '#f8fafc',
      secondary: '#a8b1c2',
    },
  },
});
