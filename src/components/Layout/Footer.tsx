import type { JSX } from 'react';
import { GitHub, LinkedIn } from '@mui/icons-material';
import { alpha, Box, Container, IconButton, Link, Stack, Typography, useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import { motion } from 'framer-motion';
import type React from 'react';

const FooterRoot = styled(Box)(({ theme }) => ({
  borderTop: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.25 : 0.7)}`,
  background:
    theme.palette.mode === 'dark'
      ? `linear-gradient(180deg, ${alpha(theme.palette.background.default, 0.1)} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`
      : `linear-gradient(180deg, ${alpha('#ffffff', 0.1)} 0%, ${alpha('#ffffff', 0.9)} 100%)`,
  backdropFilter: 'blur(8px)',
}));

const Social = styled(IconButton)<{ component?: React.ElementType; href?: string; target?: string; rel?: string }>(({ theme }) => ({
  width: 38,
  height: 38,
  borderRadius: 10,
  border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
  background: alpha(theme.palette.background.paper, 0.75),
  color: theme.palette.text.secondary,
  '&:hover': {
    color: theme.palette.primary.main,
    borderColor: alpha(theme.palette.primary.main, 0.5),
    background: alpha(theme.palette.primary.main, 0.08),
  },
}));

const Footer = (): JSX.Element => {
  const theme = useTheme();

  return (
    <motion.footer initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <FooterRoot>
        <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 3 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={{ xs: 1.8, md: 0 }}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: 'flex-start', md: 'center' }
            }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                QR Lab by{' '}
                <Link href="https://mhlsq.ro" target="_blank" rel="noopener noreferrer" underline="hover">
                  MHLSQ SOFTWARE
                </Link>
              </Typography>
              <Typography variant="caption" sx={{
                color: "text.secondary"
              }}>
                Production-ready QR creation with styling, exports and sharing.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} sx={{
              alignItems: "center"
            }}>
              <Social component="a" href="https://github.com/alexmihalascu" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                <GitHub fontSize="small" />
              </Social>
              <Social component="a" href="https://linkedin.com/in/alexandrumihalascu" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                <LinkedIn fontSize="small" />
              </Social>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  ml: 1,
                  pl: 1,
                  borderLeft: `1px solid ${alpha(theme.palette.divider, 0.8)}`
                }}>
                © {new Date().getFullYear()}
              </Typography>
            </Stack>
          </Stack>
        </Container>
      </FooterRoot>
    </motion.footer>
  );
};

export default Footer;
