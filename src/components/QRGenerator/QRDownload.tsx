import type { JSX } from 'react';
import { styled } from '@mui/material/styles';
import {
  ArrowDropDown,
  CodeOutlined,
  ContentCopyOutlined,
  ImageOutlined,
  LinkOutlined,
  PictureAsPdfOutlined,
  ShareOutlined,
} from '@mui/icons-material';
import {
  alpha,
  Alert,
  AlertColor,
  Box,
  CircularProgress,
  Divider,
  Fade,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
  Zoom,
} from '@mui/material';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import React, { useCallback, useMemo, useState } from 'react';
import type { QROptions } from '../../types/qr';

type DownloadFormat = 'png' | 'svg' | 'pdf' | 'copy' | 'share';
type ExportFormat = 'png' | 'svg' | 'pdf';

interface DownloadButtonOwnProps {
  format?: DownloadFormat;
  isMobile?: boolean;
}

const DownloadButton = styled(motion.button, {
  shouldForwardProp: (prop) => !['format', 'isMobile'].includes(prop as string),
})<DownloadButtonOwnProps>(({ theme, format = 'png', isMobile = false }) => {
  const getColorByFormat = () => {
    const colors: Record<string, typeof theme.palette.primary> = {
      png: theme.palette.primary,
      svg: theme.palette.secondary,
      pdf: theme.palette.error,
      share: theme.palette.success,
      copy: theme.palette.info,
      download: theme.palette.warning,
    };
    return colors[format] || colors.png;
  };

  const color = getColorByFormat();

  return {
    background:
      theme.palette.mode === 'dark'
        ? `linear-gradient(140deg, ${alpha(color.main, 0.92)}, ${alpha(color.dark, 0.92)})`
        : `linear-gradient(140deg, ${color.main}, ${color.dark})`,
    border: `1px solid ${alpha(color.light, 0.45)}`,
    borderRadius: 14,
    padding: theme.spacing(isMobile ? 0.7 : 1.1),
    color: '#fff',
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.pxToRem(isMobile ? 11 : 13),
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(0.5),
    width: '100%',
    height: isMobile ? 44 : 40,
    maxWidth: '100%',
    justifyContent: 'center',
    whiteSpace: 'nowrap',
    transition: theme.transitions.create(['transform', 'box-shadow', 'background', 'opacity'], { duration: 200 }),
    boxShadow: `0 8px 20px ${theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.35)' : `rgba(${parseInt(color.main.slice(1, 3), 16)}, ${parseInt(color.main.slice(3, 5), 16)}, ${parseInt(color.main.slice(5, 7), 16)}, 0.2)`}`,
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0))',
      pointerEvents: 'none',
      zIndex: 1,
    },
    '&:hover:not(:disabled)': {
      transform: 'translateY(-2px)',
      boxShadow: `0 10px 24px ${theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.5)' : `rgba(${parseInt(color.main.slice(1, 3), 16)}, ${parseInt(color.main.slice(3, 5), 16)}, ${parseInt(color.main.slice(5, 7), 16)}, 0.28)`}`,
      background:
        theme.palette.mode === 'dark'
          ? `linear-gradient(140deg, ${alpha(color.light, 0.95)}, ${alpha(color.main, 0.95)})`
          : `linear-gradient(140deg, ${color.dark}, ${color.main})`,
    },
    '&:active:not(:disabled)': {
      transform: 'translateY(0)',
      boxShadow: `0 3px 10px ${theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.3)' : `rgba(${parseInt(color.main.slice(1, 3), 16)}, ${parseInt(color.main.slice(3, 5), 16)}, ${parseInt(color.main.slice(5, 7), 16)}, 0.2)`}`,
    },
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
      transform: 'none',
      background:
        theme.palette.mode === 'dark'
          ? `linear-gradient(135deg, ${theme.palette.grey[800]}, ${theme.palette.grey[700]})`
          : `linear-gradient(135deg, ${theme.palette.grey[300]}, ${theme.palette.grey[400]})`,
      boxShadow: 'none',
    },
    '& svg': {
      fontSize: theme.typography.pxToRem(isMobile ? 17 : 20),
      color: 'inherit',
      flexShrink: 0,
    },
  };
});

const LoadingIndicator = ({ size = 20 }: { size?: number }): JSX.Element => (
  <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
    <CircularProgress size={size} color="inherit" thickness={4} sx={{ animationDuration: '0.8s' }} />
  </Box>
);

const buttonVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.07, duration: 0.3, ease: 'easeOut' as const },
  }),
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

interface SnackMessage {
  type: AlertColor | null;
  text: string;
}

interface QRDownloadProps {
  qrRef: React.RefObject<HTMLDivElement>;
  qrData: string;
  options: QROptions;
}

const QRDownload = ({ qrRef, qrData, options }: QRDownloadProps): JSX.Element => {
  const [loadingType, setLoadingType] = useState('');
  const [message, setMessage] = useState<SnackMessage>({ type: null, text: '' });
  const [shareMenuAnchor, setShareMenuAnchor] = useState<HTMLElement | null>(null);
  const [copyMenuAnchor, setCopyMenuAnchor] = useState<HTMLElement | null>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const canShare = Boolean(navigator?.share);
  const canShareFiles = typeof navigator?.canShare === 'function';
  const canCopyImageClipboard = Boolean(window.ClipboardItem && navigator?.clipboard?.write);
  const canCopyImageFallback = Boolean(navigator?.clipboard?.writeText || document.queryCommandSupported?.('copy'));
  const canAttemptCopyImage = canCopyImageClipboard || canCopyImageFallback;

  const detectedUrl = useMemo(() => {
    const value = qrData?.trim?.() || '';
    return /^https?:\/\/\S+$/i.test(value) ? value : '';
  }, [qrData]);

  const shareMessage = useMemo(() => {
    if (!qrData) return '';
    if (detectedUrl) return `Scan or open this link: ${detectedUrl}`;
    return qrData.length > 120 ? `${qrData.slice(0, 120)}...` : qrData;
  }, [detectedUrl, qrData]);

  const closeShareMenu = useCallback(() => setShareMenuAnchor(null), []);
  const closeCopyMenu = useCallback(() => setCopyMenuAnchor(null), []);

  const getFormattedInput = useCallback((data: string): string => {
    if (!data) return 'unknown';
    if (data.includes(':')) {
      const [type, content] = data.split(':');
      switch (type) {
        case 'tel':
          return (content?.replace(/[^0-9+]/g, '') || 'unknown').substring(0, 20);
        case 'WIFI': {
          const ssid = data.match(/S:(.*?);/)?.[1] || 'unknown';
          return ssid.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
        }
        case 'mailto':
          return (content?.split('@')?.[0]?.replace(/[^a-zA-Z0-9]/g, '_') || 'unknown').substring(0, 20);
        case 'BEGIN':
          if (data.includes('VCARD')) {
            const name = data.match(/FN:(.*?)(?:\r?\n|$)/)?.[1] || 'unknown';
            return name.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
          }
          return 'unknown';
        case 'http':
        case 'https':
          try {
            const url = new URL(data);
            return url.hostname.replace(/^www\./i, '').replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
          } catch {
            return 'url';
          }
        default:
          return data.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_') || 'unknown';
      }
    }
    return data.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_') || 'unknown';
  }, []);

  const getFileName = useCallback(
    (format: string): string => {
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');
      let type = 'text';
      if (qrData?.startsWith('tel:')) type = 'phone';
      else if (qrData?.startsWith('WIFI:')) type = 'wifi';
      else if (qrData?.startsWith('mailto:')) type = 'email';
      else if (qrData?.startsWith('BEGIN:VCARD')) type = 'vcard';
      else if (qrData?.match(/^https?:\/\//i)) type = 'url';
      else if (qrData?.startsWith('geo:')) type = 'location';
      else if (qrData?.startsWith('smsto:')) type = 'sms';
      else if (qrData?.startsWith('BEGIN:VCALENDAR')) type = 'event';
      const input = getFormattedInput(qrData);
      return `qr_${type}_${input}_${timestamp}.${format}`;
    },
    [qrData, getFormattedInput]
  );

  const svgToCanvas = useCallback(
    async (svg: SVGElement, size: number): Promise<HTMLCanvasElement> => {
      if (!svg) throw new Error('SVG element not found');
      const svgData = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      try {
        const canvas = document.createElement('canvas');
        const scale = window.devicePixelRatio || 1;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context unavailable');

        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = url;
        });

        canvas.width = size * scale;
        canvas.height = size * scale;
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.scale(scale, scale);
        ctx.fillStyle = options.bgColor || '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);

        return canvas;
      } finally {
        URL.revokeObjectURL(url);
      }
    },
    [options.bgColor]
  );

  const getPngBlob = useCallback(async (): Promise<Blob> => {
    const svg = qrRef.current?.querySelector<SVGElement>('svg');
    if (!svg) throw new Error('SVG element not found');
    const canvas = await svgToCanvas(svg, options.size || 512);
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        blob => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create image blob'));
        },
        'image/png',
        1
      );
    });
  }, [options.size, qrRef, svgToCanvas]);

  const blobToDataURL = useCallback(
    (blob: Blob): Promise<string> =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = (): void => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      }),
    []
  );

  const downloadSVG = useCallback(async (): Promise<void> => {
    if (!qrRef.current) throw new Error('QR reference not found');
    const svg = qrRef.current.querySelector('svg');
    if (!svg) throw new Error('SVG element not found');
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const fileName = getFileName('svg');
    const { saveAs } = await import('file-saver');
    saveAs(blob, fileName);
  }, [qrRef, getFileName]);

  const copyTextValue = useCallback(async (text: string): Promise<void> => {
    await navigator.clipboard.writeText(text);
  }, []);

  const copyToClipboard = useCallback(async (): Promise<void> => {
    if (!qrData) { setMessage({ type: 'error', text: 'No QR data to copy' }); return; }
    closeCopyMenu();
    setLoadingType('copy-text');
    try {
      await copyTextValue(qrData);
      setMessage({ type: 'success', text: 'QR text copied to clipboard' });
    } catch (err) {
      console.error('Copy text error:', err);
      setMessage({ type: 'error', text: 'Failed to copy QR text' });
    } finally { setLoadingType(''); }
  }, [closeCopyMenu, copyTextValue, qrData]);

  const copyDetectedUrl = useCallback(async (): Promise<void> => {
    if (!detectedUrl) { setMessage({ type: 'error', text: 'No URL found in this QR payload' }); return; }
    closeCopyMenu();
    setLoadingType('copy-link');
    try {
      await copyTextValue(detectedUrl);
      setMessage({ type: 'success', text: 'URL copied to clipboard' });
    } catch (err) {
      console.error('Copy url error:', err);
      setMessage({ type: 'error', text: 'Failed to copy URL' });
    } finally { setLoadingType(''); }
  }, [closeCopyMenu, copyTextValue, detectedUrl]);

  const copyShareMessage = useCallback(async (): Promise<void> => {
    if (!shareMessage) { setMessage({ type: 'error', text: 'No share text available' }); return; }
    closeShareMenu();
    setLoadingType('share-copy');
    try {
      await copyTextValue(shareMessage);
      setMessage({ type: 'success', text: 'Share message copied' });
    } catch (err) {
      console.error('Copy share text error:', err);
      setMessage({ type: 'error', text: 'Failed to copy share message' });
    } finally { setLoadingType(''); }
  }, [closeShareMenu, copyTextValue, shareMessage]);

  const downloadQR = useCallback(
    async (format: ExportFormat): Promise<void> => {
      if (!qrRef.current || !qrData) { setMessage({ type: 'error', text: 'Generate a QR code first' }); return; }
      setLoadingType(format);
      try {
        const svg = qrRef.current.querySelector<SVGElement>('svg');
        if (!svg) throw new Error('SVG element not found');
        const size = options?.size || 1024;
        const fileName = getFileName(format);

        switch (format) {
          case 'png': {
            const canvas = await svgToCanvas(svg, size);
            const blob = await new Promise<Blob>((resolve, reject) => {
              canvas.toBlob(blobData => { if (blobData) resolve(blobData); else reject(new Error('Failed to create PNG blob')); }, 'image/png', 1);
            });
            const { saveAs } = await import('file-saver');
            saveAs(blob, fileName);
            break;
          }
          case 'svg':
            await downloadSVG();
            break;
          case 'pdf': {
            const canvas = await svgToCanvas(svg, size);
            const { jsPDF } = await import('jspdf');
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
            const title = `QR Code: ${qrData.substring(0, 30)}${qrData.length > 30 ? '...' : ''}`;
            pdf.setFontSize(16);
            pdf.text(title, 20, 20);
            const imgData = canvas.toDataURL('image/png', 1);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const margin = 20;
            const imageSize = Math.min(pdfWidth - 2 * margin, pdfHeight - 2 * margin - 20);
            const xPos = (pdfWidth - imageSize) / 2;
            pdf.addImage(imgData, 'PNG', xPos, 30, imageSize, imageSize);
            pdf.setFontSize(10);
            const dataText = qrData.length > 80 ? `${qrData.substring(0, 80)}...` : qrData;
            pdf.text(dataText, 20, pdfHeight - 20);
            const timestamp = new Date().toLocaleString();
            pdf.setFontSize(8);
            pdf.text(`Generated: ${timestamp}`, pdfWidth - 60, pdfHeight - 10);
            pdf.save(fileName);
            break;
          }
          default:
            throw new Error(`Unsupported format: ${format}`);
        }
        setMessage({ type: 'success', text: `Downloaded as ${format.toUpperCase()}` });
      } catch (err) {
        console.error('Download error:', err);
        setMessage({ type: 'error', text: `Failed to download as ${format.toUpperCase()}` });
      } finally { setLoadingType(''); }
    },
    [downloadSVG, getFileName, options, qrData, qrRef, svgToCanvas]
  );

  const handleShareImage = useCallback(async (): Promise<void> => {
    if (!qrRef.current || !qrData) { setMessage({ type: 'error', text: 'Generate a QR code first' }); return; }
    if (!canShare) { setMessage({ type: 'error', text: 'Share is not available on this device' }); return; }
    setLoadingType('share-image');
    closeShareMenu();
    try {
      const blob = await getPngBlob();
      const file = new File([blob], getFileName('png'), { type: 'image/png' });
      const shareData = { title: 'QR Code', text: qrData.length > 50 ? `${qrData.substring(0, 50)}...` : qrData, files: [file] };
      if (!canShareFiles || !navigator.canShare({ files: [file] })) {
        await navigator.share({ title: shareData.title, text: shareData.text, url: detectedUrl || undefined });
      } else {
        await navigator.share(shareData);
      }
      setMessage({ type: 'success', text: 'Shared successfully' });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Share image error:', err);
        setMessage({ type: 'error', text: 'Failed to share QR image' });
      }
    } finally { setLoadingType(''); }
  }, [canShare, canShareFiles, closeShareMenu, detectedUrl, getFileName, getPngBlob, qrData, qrRef]);

  const handleShareText = useCallback(async (): Promise<void> => {
    if (!qrData) { setMessage({ type: 'error', text: 'No QR text to share' }); return; }
    if (!canShare) { setMessage({ type: 'error', text: 'Share is not available on this device' }); return; }
    setLoadingType('share-text');
    closeShareMenu();
    try {
      await navigator.share({ title: 'QR Code', text: qrData });
      setMessage({ type: 'success', text: 'Text shared successfully' });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Share text error:', err);
        setMessage({ type: 'error', text: 'Failed to share text' });
      }
    } finally { setLoadingType(''); }
  }, [canShare, closeShareMenu, qrData]);

  const handleShareUrl = useCallback(async (): Promise<void> => {
    if (!detectedUrl) { setMessage({ type: 'error', text: 'No URL found in this QR payload' }); return; }
    if (!canShare) { setMessage({ type: 'error', text: 'Share is not available on this device' }); return; }
    setLoadingType('share-url');
    closeShareMenu();
    try {
      await navigator.share({ title: 'QR Link', text: 'Open this link', url: detectedUrl });
      setMessage({ type: 'success', text: 'URL shared successfully' });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Share url error:', err);
        setMessage({ type: 'error', text: 'Failed to share URL' });
      }
    } finally { setLoadingType(''); }
  }, [canShare, closeShareMenu, detectedUrl]);

  const handleCopyImage = useCallback(async (): Promise<void> => {
    if (!qrData) { setMessage({ type: 'error', text: 'Generate a QR code first' }); return; }
    if (!window.isSecureContext) { setMessage({ type: 'error', text: 'Image copy requires HTTPS or localhost.' }); return; }
    if (!canAttemptCopyImage) { setMessage({ type: 'error', text: 'Copy image is not supported on this browser' }); return; }
    closeCopyMenu();
    closeShareMenu();
    setLoadingType('copy-image');
    let blob: Blob | undefined;
    try {
      blob = await getPngBlob();
      if (canCopyImageClipboard) {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        setMessage({ type: 'success', text: 'QR image copied to clipboard' });
      } else if (navigator?.clipboard?.writeText) {
        const dataUrl = await blobToDataURL(blob);
        await navigator.clipboard.writeText(dataUrl);
        setMessage({ type: 'info', text: 'Direct image paste not available. PNG Data URL copied instead.' });
      } else {
        const dataUrl = await blobToDataURL(blob);
        const sandbox = document.createElement('div');
        sandbox.contentEditable = 'true';
        sandbox.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        const img = document.createElement('img');
        img.src = dataUrl;
        sandbox.appendChild(img);
        document.body.appendChild(sandbox);
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(sandbox);
        selection?.removeAllRanges();
        selection?.addRange(range);
        const copied = document.execCommand('copy');
        selection?.removeAllRanges();
        document.body.removeChild(sandbox);
        if (copied) setMessage({ type: 'success', text: 'QR image copied to clipboard' });
        else throw new Error('Copy command failed');
      }
    } catch (err) {
      console.error('Copy image error:', err);
      try {
        const pngBlob = blob || (await getPngBlob());
        const fileName = getFileName('png');
        const { saveAs } = await import('file-saver');
        saveAs(pngBlob, fileName);
        setMessage({ type: 'info', text: 'Clipboard blocked image copy. PNG was downloaded instead.' });
      } catch (fallbackErr) {
        console.error('Fallback download error:', fallbackErr);
        setMessage({ type: 'error', text: 'Failed to copy image' });
      }
    } finally { setLoadingType(''); }
  }, [blobToDataURL, canAttemptCopyImage, canCopyImageClipboard, closeCopyMenu, closeShareMenu, getFileName, getPngBlob, qrData]);

  const renderButton = (
    format: DownloadFormat,
    label: string,
    icon: React.ReactNode,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void,
    index: number
  ): JSX.Element => {
    const isBusy =
      loadingType === format ||
      (format === 'copy' && loadingType.startsWith('copy')) ||
      (format === 'share' && loadingType.startsWith('share'));

    return (
      <Tooltip
        key={`btn-${format}`}
        // A disabled button used to show an empty tooltip, leaving no clue why
        // it was dead. Say what is missing instead.
        title={
          !qrData
            ? 'Generate a QR code first'
            : loadingType
            ? 'Working...'
            : format === 'copy'
            ? 'Open copy actions'
            : format === 'share'
            ? 'Open share actions'
            : `Download as ${label}`
        }
        arrow
        placement="top"
      >
        <Box sx={{ width: '100%' }}>
          <motion.div variants={buttonVariants} initial="initial" animate="animate" exit="exit" custom={index}>
            <DownloadButton
              format={format}
              onClick={onClick}
              disabled={!!loadingType || !qrData}
              whileTap={{ scale: 0.95 }}
              isMobile={isMobile}
            >
              {isBusy ? <LoadingIndicator size={isMobile ? 16 : 20} /> : icon}
              {label}
            </DownloadButton>
          </motion.div>
        </Box>
      </Tooltip>
    );
  };

  interface ButtonConfig {
    format: DownloadFormat;
    label: string;
    icon: React.ReactNode;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  }

  const buttons: ButtonConfig[] = [
    { format: 'png', label: 'PNG', icon: <ImageOutlined />, onClick: () => downloadQR('png') },
    { format: 'svg', label: 'SVG', icon: <CodeOutlined />, onClick: () => downloadQR('svg') },
    { format: 'pdf', label: 'PDF', icon: <PictureAsPdfOutlined />, onClick: () => downloadQR('pdf') },
    {
      format: 'copy',
      label: 'Copy',
      icon: <Box sx={{ display: 'flex', alignItems: 'center' }}><ContentCopyOutlined /><ArrowDropDown /></Box>,
      onClick: event => setCopyMenuAnchor(event.currentTarget),
    },
    {
      format: 'share',
      label: 'Share',
      icon: <Box sx={{ display: 'flex', alignItems: 'center' }}><ShareOutlined /><ArrowDropDown /></Box>,
      onClick: event => setShareMenuAnchor(event.currentTarget),
    },
  ];

  return (
    <Box sx={{ mt: 1.5, width: '100%' }}>
      {!qrData && (
        <Fade in={!qrData} timeout={800}>
          <Typography
            variant="body2"
            align="center"
            sx={{
              color: "text.secondary",
              mb: 2,
              fontStyle: 'italic',
              opacity: 0.7
            }}>
            Generate a QR code to enable download, copy and share options
          </Typography>
        </Fade>
      )}

      <AnimatePresence>
        <Box
          sx={{
            ...(isMobile ? {
              position: 'sticky',
              bottom: 8,
              zIndex: 12,
              p: 1,
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              backgroundColor: alpha(theme.palette.background.paper, 0.86),
              backdropFilter: 'blur(8px)',
            } : {}),
          }}
        >
          <Stack
            direction={{ xs: 'row', sm: 'row' }}
            spacing={isMobile ? 1 : 2}
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: theme.spacing(isMobile ? 1 : 2),
              justifyContent: 'center',
              alignItems: 'center',
              '& > *': { flex: isMobile ? '0 0 calc(50% - 8px)' : '1 1 0', minWidth: isMobile ? 0 : 120 },
            }}
          >
            {buttons.map((button, index) =>
              renderButton(button.format, button.label, button.icon, button.onClick, index)
            )}
          </Stack>
        </Box>
      </AnimatePresence>

      <Menu
        anchorEl={copyMenuAnchor}
        open={Boolean(copyMenuAnchor)}
        onClose={closeCopyMenu}
        slotProps={{ paper: { sx: { minWidth: 230, borderRadius: 2, backdropFilter: 'blur(12px)', backgroundColor: alpha(theme.palette.background.paper, 0.9), border: `1px solid ${alpha(theme.palette.divider, 0.4)}` } } }}
      >
        <MenuItem onClick={copyToClipboard} disabled={!qrData || !!loadingType}>
          <ListItemIcon><ContentCopyOutlined fontSize="small" /></ListItemIcon>
          <ListItemText primary="Copy QR Text" secondary="Copy payload" />
        </MenuItem>
        {detectedUrl && (
          <MenuItem onClick={copyDetectedUrl} disabled={!qrData || !!loadingType}>
            <ListItemIcon><LinkOutlined fontSize="small" /></ListItemIcon>
            <ListItemText primary="Copy URL" secondary="Copy only the link" />
          </MenuItem>
        )}
        <MenuItem onClick={handleCopyImage} disabled={!qrData || !!loadingType}>
          <ListItemIcon><ImageOutlined fontSize="small" /></ListItemIcon>
          <ListItemText primary="Copy Image" secondary="Paste in chat/docs" />
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={shareMenuAnchor}
        open={Boolean(shareMenuAnchor)}
        onClose={closeShareMenu}
        slotProps={{ paper: { sx: { minWidth: 230, borderRadius: 2, backdropFilter: 'blur(12px)', backgroundColor: alpha(theme.palette.background.paper, 0.9), border: `1px solid ${alpha(theme.palette.divider, 0.4)}` } } }}
      >
        {canShare && (
          <MenuItem onClick={handleShareImage} disabled={!qrData || !!loadingType}>
            <ListItemIcon><ShareOutlined fontSize="small" /></ListItemIcon>
            <ListItemText primary="Share Image" secondary="Send QR as PNG" />
          </MenuItem>
        )}
        {canShare && (
          <MenuItem onClick={handleShareText} disabled={!qrData || !!loadingType}>
            <ListItemIcon><ContentCopyOutlined fontSize="small" /></ListItemIcon>
            <ListItemText primary="Share Text" secondary="Send only payload" />
          </MenuItem>
        )}
        {canShare && detectedUrl && (
          <MenuItem onClick={handleShareUrl} disabled={!qrData || !!loadingType}>
            <ListItemIcon><LinkOutlined fontSize="small" /></ListItemIcon>
            <ListItemText primary="Share URL" secondary="Send direct link" />
          </MenuItem>
        )}
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={copyShareMessage} disabled={!qrData || !!loadingType}>
          <ListItemIcon><ContentCopyOutlined fontSize="small" /></ListItemIcon>
          <ListItemText primary="Copy Share Message" secondary="Ready text for chat" />
        </MenuItem>
      </Menu>

      <AnimatePresence>
        {message.text && (
          <Zoom in={!!message.text}>
            <Snackbar
              open={!!message.text}
              autoHideDuration={4000}
              onClose={() => setMessage({ type: null, text: '' })}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
              <Alert
                severity={message.type ?? undefined}
                variant="filled"
                sx={{ width: '100%', boxShadow: theme.shadows[6], borderRadius: Number(theme.shape.borderRadius) * 1.5 }}
                onClose={() => setMessage({ type: null, text: '' })}
              >
                {message.text}
              </Alert>
            </Snackbar>
          </Zoom>
        )}
      </AnimatePresence>
    </Box>
  );
};

export default QRDownload;
