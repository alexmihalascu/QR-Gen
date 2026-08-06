import { QrCode2 } from '@mui/icons-material';
import { alpha, Box, Fade, Stack, Typography, useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { forwardRef, useEffect, useMemo, useState } from 'react';
import type { QROptions } from '../../types/qr';

const Root = styled(motion.div)(({ theme }) => ({
  width: '100%',
  borderRadius: 14,
  border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.3 : 0.7)}`,
  background:
    theme.palette.mode === 'dark'
      ? `linear-gradient(160deg, ${alpha(theme.palette.background.paper, 0.88)} 0%, ${alpha('#0f172a', 0.92)} 100%)`
      : `linear-gradient(160deg, ${alpha('#ffffff', 0.97)} 0%, ${alpha('#f8fafc', 0.99)} 100%)`,
  padding: theme.spacing(1.5),
}));

const Stage = styled(Box)(({ theme }) => ({
  width: '100%',
  aspectRatio: '1 / 1',
  borderRadius: 10,
  border: `1px dashed ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.4 : 0.7)}`,
  display: 'grid',
  placeItems: 'center',
  padding: theme.spacing(1.2),
  position: 'relative',
  overflow: 'hidden',
  '& svg': {
    width: '100%',
    height: '100%',
    maxWidth: '100%',
    maxHeight: '100%',
  },
}));

const detectTypeLabel = (data: string): string => {
  const normalized = data.toLowerCase();
  if (normalized.startsWith('http')) return 'URL';
  if (normalized.startsWith('mailto:')) return 'Email';
  if (normalized.startsWith('tel:')) return 'Phone';
  if (normalized.startsWith('wifi:')) return 'Wi-Fi';
  if (normalized.startsWith('begin:vcalendar') || normalized.includes('begin:vevent')) return 'Event';
  if (normalized.startsWith('geo:')) return 'Location';
  if (normalized.startsWith('begin:vcard')) return 'Contact';
  if (normalized.startsWith('smsto:')) return 'SMS';
  return 'Text';
};

interface QRCodeDisplayProps {
  data: string;
  options?: Partial<QROptions>;
  title?: string;
  subtitle?: string;
}

const QRCodeDisplay = forwardRef<HTMLDivElement, QRCodeDisplayProps>(
  ({ data, options = {}, title, subtitle }, ref) => {
    const theme = useTheme();
    const [isLoading, setIsLoading] = useState(false);

    const merged = useMemo(
      () => ({
        size: 512,
        level: 'H' as const,
        bgColor: theme.palette.mode === 'dark' ? '#101a2f' : '#ffffff',
        fgColor: theme.palette.mode === 'dark' ? '#f8fafc' : '#0f172a',
        includeMargin: true,
        cornerRadius: 0,
        logoSize: 20,
        logoEnabled: false,
        logoImage: null as string | null,
        ...options,
      }),
      [options, theme.palette.mode]
    );

    useEffect(() => {
      if (!data) return;
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 260);
      return () => clearTimeout(timer);
    }, [data]);

    const logoSizePixels = Math.round(merged.size * ((merged.logoSize || 20) / 100));

    return (
      <Root
        ref={ref}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <Stack spacing={0.8}>
          <Box>
            <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700, fontSize: '0.9rem' }}>
              {title || 'QR Code'}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontSize: '0.75rem'
              }}>
              {subtitle || 'Select a type and fill the form to generate.'}
            </Typography>
          </Box>

          <Stage
            sx={{
              backgroundColor: data
                ? merged.bgColor === 'transparent'
                  ? alpha(theme.palette.background.default, 0.4)
                  : merged.bgColor
                : alpha(theme.palette.background.default, 0.45),
            }}
          >
            {!data && (
              <Stack
                spacing={1}
                sx={{
                  alignItems: "center",
                  color: 'text.secondary'
                }}>
                <QrCode2 sx={{ fontSize: 44, opacity: 0.7 }} />
                <Typography variant="caption">Your QR preview appears here</Typography>
              </Stack>
            )}

            {data && (
              <Fade in={!isLoading} timeout={220}>
                <Box sx={{ width: '100%', height: '100%' }}>
                  <QRCodeSVG
                    value={data}
                    size={Math.min(merged.size, 1024)}
                    level={merged.level}
                    bgColor={merged.bgColor}
                    fgColor={merged.fgColor}
                    includeMargin={merged.includeMargin}
                    style={{ borderRadius: merged.cornerRadius || 0 }}
                    imageSettings={
                      merged.logoEnabled && merged.logoImage
                        ? {
                            src: merged.logoImage,
                            width: logoSizePixels,
                            height: logoSizePixels,
                            excavate: true,
                          }
                        : undefined
                    }
                  />
                </Box>
              </Fade>
            )}
          </Stage>

          {data && (
            <Stack direction="row" spacing={1} sx={{
              flexWrap: "wrap"
            }}>
              <Typography
                variant="caption"
                sx={{
                  px: 1,
                  py: 0.35,
                  borderRadius: 20,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.4)}`,
                  color: 'primary.main',
                  fontWeight: 700,
                }}
              >
                {detectTypeLabel(data)}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  pt: 0.4
                }}>
                {data.length > 56 ? `${data.slice(0, 56)}...` : data}
              </Typography>
            </Stack>
          )}
        </Stack>
      </Root>
    );
  }
);

QRCodeDisplay.displayName = 'QRCodeDisplay';

export default QRCodeDisplay;
