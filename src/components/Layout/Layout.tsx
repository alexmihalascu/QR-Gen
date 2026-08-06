import type { JSX } from 'react';
import React from 'react';
import { alpha, Box, Container, useMediaQuery, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import Footer from './Footer';
import Header from './Header';

interface LayoutProps {
  children: React.ReactNode;
}

const AmbientBackground = (): JSX.Element => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background:
            theme.palette.mode === 'dark'
              ? isMobile
                ? 'radial-gradient(circle at 20% 15%, rgba(52, 211, 153, 0.16), transparent 44%)'
                : 'radial-gradient(circle at 12% 14%, rgba(52, 211, 153, 0.18), transparent 40%), radial-gradient(circle at 88% 90%, rgba(251, 146, 60, 0.18), transparent 38%)'
              : isMobile
              ? 'radial-gradient(circle at 20% 15%, rgba(15, 118, 110, 0.14), transparent 46%)'
              : 'radial-gradient(circle at 10% 12%, rgba(15, 118, 110, 0.18), transparent 42%), radial-gradient(circle at 86% 88%, rgba(249, 115, 22, 0.18), transparent 38%)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: isMobile ? 0.08 : theme.palette.mode === 'dark' ? 0.24 : 0.34,
          backgroundImage: `linear-gradient(${alpha(theme.palette.text.primary, 0.08)} 1px, transparent 1px), linear-gradient(90deg, ${alpha(theme.palette.text.primary, 0.08)} 1px, transparent 1px)`,
          backgroundSize: isMobile ? '28px 28px' : '22px 22px',
          maskImage: 'radial-gradient(circle at 50% 50%, black, transparent 80%)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg, ${alpha(theme.palette.background.default, 0)} 0%, ${alpha(theme.palette.background.default, 0.95)} 100%)`,
        }}
      />
    </Box>
  );
};

const Layout = ({ children }: LayoutProps): JSX.Element => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflowX: 'clip',
        bgcolor: 'background.default',
      }}
    >
      <AmbientBackground />
      <Header />

      <Container
        maxWidth="xl"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component={motion.main as any}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        sx={{
          flex: 1,
          pt: { xs: 7.5, md: 8.5 },
          pb: { xs: 2.5, md: 4 },
          px: { xs: 0.75, sm: 1.5, md: 3 },
        }}
      >
        {children}
      </Container>

      <Footer />
    </Box>
  );
};

export default Layout;
