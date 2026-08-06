import type { JSX } from 'react';
import { QrCode2 } from '@mui/icons-material';
import {
  alpha,
  AppBar,
  Box,
  Container,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import ThemeToggle from '../UI/ThemeToggle';

interface HeaderBarProps {
  scrolled?: number;
}

const HeaderBar = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== 'scrolled',
})<HeaderBarProps>(({ theme, scrolled }) => ({
  background:
    theme.palette.mode === 'dark'
      ? `linear-gradient(180deg, ${alpha(theme.palette.background.paper, scrolled ? 0.92 : 0.55)} 0%, ${alpha(theme.palette.background.default, 0.4)} 100%)`
      : `linear-gradient(180deg, ${alpha(theme.palette.background.paper, scrolled ? 0.96 : 0.6)} 0%, ${alpha('#ffffff', 0.55)} 100%)`,
  borderBottom: `1px solid ${alpha(theme.palette.divider, scrolled ? 0.45 : 0.18)}`,
  backdropFilter: 'blur(18px)',
  boxShadow: scrolled ? `0 12px 36px ${alpha(theme.palette.common.black, 0.12)}` : 'none',
  transition: theme.transitions.create(['background', 'box-shadow', 'border-color'], {
    duration: theme.transitions.duration.shorter,
  }),
}));

const BrandBadge = styled(Box)(({ theme }) => ({
  width: 34,
  height: 34,
  borderRadius: 9,
  display: 'grid',
  placeItems: 'center',
  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
  color: '#fff',
  boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.3)}`,
}));

const Header = (): JSX.Element => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.div initial={{ y: -18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1100 }}>
      <HeaderBar
        position="static"
        scrolled={scrolled ? 1 : 0}
        elevation={0}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: { xs: 54, md: 58 }, justifyContent: 'space-between' }}>
            <Stack direction="row" spacing={1.6} sx={{
              alignItems: "center"
            }}>
              <BrandBadge>
                <QrCode2 fontSize="small" />
              </BrandBadge>

              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                    lineHeight: 1.1,
                    fontSize: isMobile ? '0.95rem' : '1rem',
                    color: theme.palette.mode === 'light' ? '#0f172a' : theme.palette.text.primary,
                  }}
                >
                  QR Lab
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    letterSpacing: '0.04em'
                  }}>
                  CREATE. STYLE. SHARE.
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.25} sx={{
              alignItems: "center"
            }}>
              <ThemeToggle />
            </Stack>
          </Toolbar>
        </Container>
      </HeaderBar>
    </motion.div>
  );
};

export default Header;
