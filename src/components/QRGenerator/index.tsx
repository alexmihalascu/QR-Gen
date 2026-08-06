import type { JSX } from 'react';
import { styled } from '@mui/material/styles';
import {
  AutoFixHigh,
  Bolt,
  CheckCircle,
  Close,
  DeleteSweep,
  Email,
  ExpandLess,
  ExpandMore,
  Event,
  History,
  InfoOutlined,
  Language,
  Link as LinkIcon,
  LocationOn,
  Phone,
  QrCode2,
  RestartAlt,
  Sms,
  TextFields,
  Tune,
  WarningAmber,
  Wifi,
} from '@mui/icons-material';
import {
  alpha,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getQRScanInsights } from '../../utils/qrInsights';
import { formatQRData } from '../../utils/qrFormatters';
import QRCodeDisplay from './QRCodeDisplay';
import QRControls from './QRControls';
import QRDownload from './QRDownload';
import QRForm from './QRForm';
import type { QRTabType, QRData, QROptions, HistoryItem, Template } from '../../types/qr';

const TABS: Array<{ value: QRTabType; label: string; icon: React.ReactElement }> = [
  { value: 'url', label: 'URL', icon: <LinkIcon sx={{
    fontSize: "small"
  }} /> },
  { value: 'text', label: 'Text', icon: <TextFields fontSize="small" /> },
  { value: 'email', label: 'Email', icon: <Email fontSize="small" /> },
  { value: 'phone', label: 'Phone', icon: <Phone fontSize="small" /> },
  { value: 'sms', label: 'SMS', icon: <Sms fontSize="small" /> },
  { value: 'wifi', label: 'Wi-Fi', icon: <Wifi fontSize="small" /> },
  { value: 'event', label: 'Event', icon: <Event fontSize="small" /> },
  { value: 'geo', label: 'Location', icon: <LocationOn fontSize="small" /> },
  { value: 'vcard', label: 'vCard', icon: <Language fontSize="small" /> },
];

const MOBILE_TAB_LABELS: Record<QRTabType, string> = {
  url: 'URL', text: 'Text', email: 'Mail', phone: 'Call',
  sms: 'SMS', wifi: 'Wi-Fi', event: 'Event', geo: 'Geo', vcard: 'Card',
};

const TEMPLATE_LIBRARY: Record<QRTabType, Template[]> = {
  url: [
    { label: 'Portfolio', value: 'https://mhlsq.ro' },
    { label: 'Docs', value: 'https://developer.mozilla.org' },
    { label: 'Support', value: 'https://example.com/support' },
  ],
  text: [
    { label: 'Wi-Fi Note', value: 'Guest access code: 4821. Expires at 22:00.' },
    { label: 'CTA', value: 'Scan and claim your 20% launch discount.' },
    { label: 'Event Booth', value: 'Meet us at Booth B12 - Demo every hour.' },
  ],
  email: [
    { label: 'Sales', value: 'sales@company.com' },
    { label: 'Support', value: 'support@company.com' },
    { label: 'Jobs', value: 'careers@company.com' },
  ],
  phone: [
    { label: 'US Office', value: '+14085551212' },
    { label: 'EU Office', value: '+35315551212' },
  ],
  sms: [
    { label: 'Booking', value: { phone: '+14085551212', message: 'Hi, I want to reserve a table.' } },
    { label: 'Pickup', value: { phone: '+40740111222', message: 'Ready for pickup in 10 minutes.' } },
  ],
  wifi: [
    { label: 'Office Guest', value: { ssid: 'OfficeGuest', password: 'guest2026', encryption: 'WPA' } },
    { label: 'Cafe Open', value: { ssid: 'Cafe-Open', password: '', encryption: 'nopass' } },
  ],
  event: [
    { label: 'Launch', value: { title: 'Product Launch Live', location: 'Innovation Hall, Bucharest', start: '2026-03-15T10:00', end: '2026-03-15T12:00' } },
  ],
  geo: [
    { label: 'HQ', value: { lat: '44.437825', lng: '26.097522' } },
    { label: 'Airport', value: { lat: '44.571111', lng: '26.085000' } },
  ],
  vcard: [
    { label: 'Business Card', value: { name: 'Alex Mihalascu', email: 'hello@mhlsq.ro', phone: '+40740111222', address: 'Bucharest, Romania', company: 'MHLSQ SOFTWARE', title: 'Founder' } },
  ],
};

const cloneData = (value: QRData): QRData => {
  if (typeof value === 'string') return value;
  return JSON.parse(JSON.stringify(value)) as QRData;
};

const Root = styled(Box)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  padding: theme.spacing(0.75),
  [theme.breakpoints.up('md')]: { padding: theme.spacing(1.5) },
}));

const Hero = styled(motion.div)(({ theme }) => ({
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
  paddingBottom: theme.spacing(1),
  marginBottom: theme.spacing(1),
}));

const MainGrid = styled(Box)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing(1.5),
  gridTemplateColumns: '1fr',
  [theme.breakpoints.up('md')]: {
    gridTemplateColumns: 'minmax(0, 1.1fr) minmax(300px, 0.9fr)',
    alignItems: 'start',
  },
}));

const Panel = styled(motion.div)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  overflow: 'hidden',
  contain: 'content',
  contentVisibility: 'auto',
  containIntrinsicSize: '400px',
  borderRadius: 16,
  border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.3 : 0.7)}`,
  background:
    theme.palette.mode === 'dark'
      ? `linear-gradient(155deg, ${alpha(theme.palette.background.paper, 0.88)} 0%, ${alpha('#0f172a', 0.9)} 100%)`
      : `linear-gradient(155deg, ${alpha('#ffffff', 0.95)} 0%, ${alpha('#f8fafc', 0.97)} 100%)`,
  backdropFilter: 'blur(8px)',
  boxShadow:
    theme.palette.mode === 'dark'
      ? `0 8px 28px ${alpha('#020617', 0.35)}`
      : `0 8px 28px ${alpha('#0f172a', 0.07)}`,
  padding: theme.spacing(1.5),
  [theme.breakpoints.up('md')]: { padding: theme.spacing(2) },
}));

const StickyPanel = styled(Box)(({ theme }) => ({
  [theme.breakpoints.up('lg')]: { position: 'sticky', top: 70, alignSelf: 'start' },
}));

const TypeTabs = styled(Tabs)(({ theme }) => ({
  minHeight: 44,
  '.MuiTabs-flexContainer': { gap: 8 },
  '.MuiTabs-indicator': { height: 2, borderRadius: 2 },
  '.MuiTab-root': {
    minHeight: 44,
    borderRadius: 10,
    minWidth: 'auto',
    padding: '8px 12px',
    textTransform: 'none',
    fontWeight: 600,
    color: theme.palette.text.secondary,
    '&.Mui-selected': { color: theme.palette.primary.main, backgroundColor: alpha(theme.palette.primary.main, 0.1) },
    [theme.breakpoints.down('sm')]: { minHeight: 38, padding: '6px 10px', fontSize: '0.78rem' },
  },
}));

const HintSurface = styled(Box)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  overflow: 'hidden',
  borderRadius: 14,
  border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.38 : 0.85)}`,
  background:
    theme.palette.mode === 'dark'
      ? alpha(theme.palette.background.paper, 0.45)
      : alpha(theme.palette.background.default, 0.7),
  padding: theme.spacing(1.2),
}));

const MobileSwitcher = styled(Box)(({ theme }) => ({
  position: 'sticky',
  top: 60,
  zIndex: 20,
  marginBottom: theme.spacing(1),
  padding: theme.spacing(0.5),
  borderRadius: 12,
  border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.3 : 0.7)}`,
  background: alpha(theme.palette.background.paper, 0.9),
  backdropFilter: 'blur(8px)',
}));

// MobileSwitcher is defined but used conditionally - keeping for future use
void MobileSwitcher;

const getInitialDataForTab = (tab: QRTabType): QRData => {
  switch (tab) {
    case 'wifi': return { ssid: '', password: '', encryption: 'WPA' };
    case 'vcard': return { name: '', email: '', phone: '', address: '', company: '', title: '' };
    case 'sms': return { phone: '', message: '' };
    case 'event': return { title: '', location: '', start: '', end: '' };
    case 'geo': return { lat: '', lng: '' };
    default: return '';
  }
};

const getIconForType = (type: QRTabType): React.ReactElement => {
  switch (type) {
    case 'url': return (
      <LinkIcon sx={{
        fontSize: "small"
      }} />
    );
    case 'text': return <TextFields fontSize="small" />;
    case 'email': return <Email fontSize="small" />;
    case 'phone': return <Phone fontSize="small" />;
    case 'sms': return <Sms fontSize="small" />;
    case 'wifi': return <Wifi fontSize="small" />;
    case 'event': return <Event fontSize="small" />;
    case 'geo': return <LocationOn fontSize="small" />;
    case 'vcard': return <Language fontSize="small" />;
    default: return <QrCode2 fontSize="small" />;
  }
};

const getHistoryLabel = (item: HistoryItem): string => {
  const { type, data } = item;
  if (typeof data === 'string') return data.slice(0, 20) + (data.length > 20 ? '...' : '');
  switch (type) {
    case 'wifi': return (data as { ssid?: string }).ssid || 'Wi-Fi';
    case 'vcard': return (data as { name?: string }).name || 'Contact';
    case 'sms': return (data as { phone?: string }).phone || 'SMS';
    case 'event': return (data as { title?: string }).title || 'Event';
    case 'geo': {
      const d = data as { lat?: string; lng?: string };
      return d.lat && d.lng ? `${d.lat}, ${d.lng}` : 'Location';
    }
    default: return type;
  }
};

const getQRTitle = (activeTab: QRTabType): string => {
  const titles: Record<QRTabType, string> = {
    url: 'Website QR', text: 'Text QR', email: 'Email QR', phone: 'Phone QR',
    sms: 'SMS QR', wifi: 'Wi-Fi QR', event: 'Event QR', geo: 'Location QR', vcard: 'Contact QR',
  };
  return titles[activeTab] || 'QR Code';
};

const getQRSubtitle = (activeTab: QRTabType, data: QRData): string => {
  if (!data) return 'Configure content from the Builder panel.';
  if (typeof data === 'string') return data.length > 42 ? `${data.slice(0, 42)}...` : data;
  switch (activeTab) {
    case 'wifi': return (data as { ssid?: string }).ssid ? `Network: ${(data as { ssid: string }).ssid}` : 'Wi-Fi credentials';
    case 'vcard': return (data as { name?: string }).name || 'Contact card';
    case 'sms': return (data as { phone?: string }).phone ? `Recipient: ${(data as { phone: string }).phone}` : 'SMS payload';
    case 'event': return (data as { title?: string }).title || 'Calendar event';
    case 'geo': {
      const d = data as { lat?: string; lng?: string };
      return d.lat && d.lng ? `${d.lat}, ${d.lng}` : 'Coordinates';
    }
    default: return 'Custom content';
  }
};

const QRGenerator = (): JSX.Element => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const previousMode = useRef<string>(theme.palette.mode);
  const tabsRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  const defaultOptions = useMemo(
    (): QROptions => ({
      size: 512,
      level: 'H',
      bgColor: theme.palette.mode === 'dark' ? '#101a2f' : '#FFFFFF',
      fgColor: theme.palette.mode === 'dark' ? '#F8FAFC' : '#0F172A',
      includeMargin: true,
      cornerRadius: 0,
      imageOverlay: null,
      logoSize: 20,
      logoEnabled: false,
      logoImage: null,
    }),
    [theme.palette.mode]
  );

  const [activeTab, setActiveTab] = useState<QRTabType>('url');
  const [qrData, setQRData] = useState<QRData>('https://mhlsq.ro');
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [mobileView, setMobileView] = useState<'builder' | 'preview'>('builder');
  const [controlsDrawerOpen, setControlsDrawerOpen] = useState(false);
  const [showBuilderExtras, setShowBuilderExtras] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem('qrHistory');
      return raw ? JSON.parse(raw) as HistoryItem[] : [];
    } catch { return []; }
  });
  const [qrOptions, setQROptions] = useState<QROptions>(() => {
    try {
      const raw = localStorage.getItem('qrOptions');
      return raw ? { ...defaultOptions, ...JSON.parse(raw) as Partial<QROptions> } : defaultOptions;
    } catch { return defaultOptions; }
  });

  // mobileView is set but also used to determine active panel - suppress unused warning
  void mobileView;

  const availableTemplates = useMemo(() => TEMPLATE_LIBRARY[activeTab] || [], [activeTab]);

  useEffect(() => {
    if (!isMobile) {
      setMobileView('builder');
      setControlsDrawerOpen(false);
      setShowBuilderExtras(true);
    } else {
      setShowBuilderExtras(false);
    }
  }, [isMobile]);

  useEffect(() => { localStorage.setItem('qrHistory', JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem('qrOptions', JSON.stringify(qrOptions)); }, [qrOptions]);

  useEffect(() => {
    setQROptions(prev => ({
      ...defaultOptions,
      ...prev,
      ...(prev.bgColor === (previousMode.current === 'dark' ? '#101a2f' : '#FFFFFF') ? { bgColor: defaultOptions.bgColor } : {}),
      ...(prev.fgColor === (previousMode.current === 'dark' ? '#F8FAFC' : '#0F172A') ? { fgColor: defaultOptions.fgColor } : {}),
    }));
    previousMode.current = theme.palette.mode;
  }, [defaultOptions, theme.palette.mode]);

  useEffect(() => {
    if (!tabsRef.current) return;
    const scroller = tabsRef.current.querySelector('.MuiTabs-scroller');
    const active = scroller?.querySelector('.Mui-selected');
    if (!scroller || !active) return;
    const timer = setTimeout(() => {
      const width = scroller.getBoundingClientRect().width;
      const activeEl = active as HTMLElement;
      const activeWidth = activeEl.getBoundingClientRect().width;
      const left = activeEl.offsetLeft - width / 2 + activeWidth / 2;
      (scroller as HTMLElement).scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }, 80);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const formattedQRData = useMemo(() => formatQRData(activeTab, qrData), [activeTab, qrData]);
  const scanInsights = useMemo(
    () => getQRScanInsights(formattedQRData, qrOptions, theme.palette.mode as 'light' | 'dark'),
    [formattedQRData, qrOptions, theme.palette.mode]
  );

  useEffect(() => {
    if (!formattedQRData) return;
    const isEmptyObject = typeof qrData === 'object' && Object.values(qrData || {}).every(v => !v);
    if (!qrData || isEmptyObject) return;
    const timer = setTimeout(() => {
      const historyItem: HistoryItem = { id: Date.now(), type: activeTab, data: qrData, timestamp: new Date().toISOString() };
      setHistory(prev => {
        const duplicate = prev.find(
          item => item.type === activeTab && (typeof qrData === 'string' ? item.data === qrData : JSON.stringify(item.data) === JSON.stringify(qrData))
        );
        if (duplicate) {
          return [{ ...duplicate, timestamp: new Date().toISOString() }, ...prev.filter(item => item.id !== duplicate.id)].slice(0, 10);
        }
        return [historyItem, ...prev].slice(0, 10);
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [activeTab, formattedQRData, qrData]);

  const selectTab = (tab: QRTabType): void => {
    setActiveTab(tab);
    setQRData(getInitialDataForTab(tab));
  };

  const onTabChange = (_: React.SyntheticEvent, tab: QRTabType): void => {
    selectTab(tab);
  };

  const loadFromHistory = (item: HistoryItem): void => {
    setActiveTab(item.type);
    setQRData(cloneData(item.data));
  };

  const applyTemplate = useCallback((template: Template): void => {
    setQRData(cloneData(template.value));
  }, []);

  const randomizeStyle = useCallback((): void => {
    const palette = [
      { fgColor: '#0f172a', bgColor: '#ffffff' },
      { fgColor: '#115e59', bgColor: '#ecfeff' },
      { fgColor: '#7c2d12', bgColor: '#fff7ed' },
      { fgColor: '#4c1d95', bgColor: '#f5f3ff' },
      { fgColor: '#f8fafc', bgColor: '#0f172a' },
    ];
    const selected = palette[Math.floor(Math.random() * palette.length)];
    const ecc = (['M', 'Q', 'H'] as QROptions['level'][])[Math.floor(Math.random() * 3)];
    const cornerRadius = [0, 4, 8, 12, 16, 20][Math.floor(Math.random() * 6)];
    setQROptions(prev => ({ ...prev, ...selected, level: ecc, cornerRadius, includeMargin: Math.random() > 0.25 }));
  }, []);

  const resetCurrentForm = useCallback((): void => {
    setQRData(getInitialDataForTab(activeTab));
  }, [activeTab]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const targetTag = (event.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea') return;
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'r') { event.preventDefault(); randomizeStyle(); }
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'd') { event.preventDefault(); if (availableTemplates[0]) applyTemplate(availableTemplates[0]); }
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'k') { event.preventDefault(); resetCurrentForm(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyTemplate, availableTemplates, randomizeStyle, resetCurrentForm]);

  return (
    <Root>
      <Hero initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: "center",
            justifyContent: "space-between"
          }}>
          <Box sx={{ minWidth: 0 }}>
            {!isMobile && (
              <Typography variant="overline" sx={{ letterSpacing: '0.12em', color: 'text.secondary', fontSize: '0.65rem' }}>
                QR LAB STUDIO
              </Typography>
            )}
            <Typography variant="h1" sx={{ mt: isMobile ? 0 : 0.2, fontSize: { xs: '1.15rem', sm: '1.4rem', md: '1.7rem' }, textWrap: 'balance' }}>
              {isMobile ? 'QR Lab Studio' : 'Rebuild how people scan your content.'}
            </Typography>
            {!isMobile && (
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  mt: 0.4,
                  maxWidth: 560,
                  fontSize: '0.8rem'
                }}>
                Configure payloads, style every detail, export or share instantly.
              </Typography>
            )}
          </Box>
        </Stack>
      </Hero>

      <MainGrid>
        <Panel initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Stack spacing={1.5}>
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center"
              }}>
              <Stack direction="row" spacing={1} sx={{
                alignItems: "center"
              }}>
                <QrCode2 fontSize="small" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Builder</Typography>
              </Stack>
              <Chip size="small" label={TABS.find(tab => tab.value === activeTab)?.label || 'QR'} />
            </Stack>

            {!isMobile && (
              <Box ref={tabsRef}>
                <TypeTabs value={activeTab} onChange={onTabChange} variant="scrollable" scrollButtons={false} allowScrollButtonsMobile aria-label="QR type tabs">
                  {TABS.map(tab => (
                    <Tab key={tab.value} value={tab.value} icon={tab.icon} iconPosition="start" label={tab.label} />
                  ))}
                </TypeTabs>
              </Box>
            )}

            {isMobile && (
              <HintSurface sx={{ p: 0.8 }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 0.6 }}>
                  {TABS.map(tab => (
                    <Button
                      key={tab.value}
                      size="small"
                      variant={activeTab === tab.value ? 'contained' : 'text'}
                      onClick={() => selectTab(tab.value)}
                      sx={{ minWidth: 0, minHeight: 36, px: 0.5, py: 0.5, fontSize: '0.7rem', lineHeight: 1.2, whiteSpace: 'normal', display: 'flex', flexDirection: 'column', gap: 0.2, borderRadius: 2, '& .MuiSvgIcon-root': { fontSize: '0.85rem' } }}
                    >
                      {tab.icon}
                      {MOBILE_TAB_LABELS[tab.value] || tab.label}
                    </Button>
                  ))}
                </Box>
              </HintSurface>
            )}

            {isMobile && (
              <Button size="small" variant="text" endIcon={showBuilderExtras ? <ExpandLess /> : <ExpandMore />} onClick={() => setShowBuilderExtras(prev => !prev)} sx={{ alignSelf: 'flex-start', mt: -0.4 }}>
                {showBuilderExtras ? 'Hide tools' : 'Show tools'}
              </Button>
            )}

            <Collapse in={!isMobile || showBuilderExtras}>
              <Stack spacing={1.2}>
                <HintSurface>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{
                    alignItems: { xs: 'stretch', sm: 'center' }
                  }}>
                    <Button size="small" variant="outlined" startIcon={<Bolt />} onClick={randomizeStyle}>Random Style</Button>
                    <Button size="small" variant="outlined" startIcon={<AutoFixHigh />} onClick={() => availableTemplates[0] && applyTemplate(availableTemplates[0])} disabled={!availableTemplates.length}>Load Demo</Button>
                    <Button size="small" variant="outlined" startIcon={<RestartAlt />} onClick={resetCurrentForm}>Clear Current</Button>
                  </Stack>
                  {!isMobile && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        display: 'block',
                        mt: 0.9
                      }}>
                      Shortcuts: `Ctrl+Shift+R` random style, `Ctrl+Shift+D` demo payload, `Ctrl+Shift+K` clear.
                    </Typography>
                  )}
                </HintSurface>

                {availableTemplates.length > 0 && (
                  <HintSurface>
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: "center",
                        mb: 1,
                        flexWrap: 'wrap'
                      }}>
                      <InfoOutlined sx={{ fontSize: 16 }} />
                      <Typography variant="subtitle2">Smart Templates</Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.8} sx={{ overflowX: 'auto', pb: 0.3 }}>
                      {availableTemplates.map(template => (
                        <Chip key={template.label} size="small" label={template.label} clickable variant="outlined" onClick={() => applyTemplate(template)} />
                      ))}
                    </Stack>
                  </HintSurface>
                )}

                {history.length > 0 && (
                  <Box>
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1
                      }}>
                      <Stack direction="row" spacing={1} sx={{
                        alignItems: "center"
                      }}>
                        <History fontSize="small" />
                        <Typography variant="subtitle2">Recent Compositions</Typography>
                      </Stack>
                      <Tooltip title="Clear history">
                        <IconButton size="small" onClick={() => setHistory([])} aria-label="Clear history">
                          <DeleteSweep fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                    <Stack direction="row" spacing={0.8} sx={{ overflowX: 'auto', pb: 0.5 }}>
                      {history.slice(0, 8).map(item => (
                        <Chip key={item.id} size="small" icon={getIconForType(item.type)} label={getHistoryLabel(item)} variant="outlined" clickable onClick={() => loadFromHistory(item)} />
                      ))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Collapse>

            <QRForm type={activeTab} data={qrData} onChange={setQRData} />

            <Box>
              <Button
                variant={showAdvancedOptions ? 'contained' : 'outlined'}
                size={isMobile ? 'small' : 'medium'}
                startIcon={<Tune fontSize="small" />}
                onClick={() => {
                  if (isMobile) setControlsDrawerOpen(true);
                  else setShowAdvancedOptions(prev => !prev);
                }}
              >
                {isMobile ? 'Styling' : showAdvancedOptions ? 'Hide Styling' : 'Advanced Styling'}
              </Button>
              {!isMobile && (
                <Collapse in={showAdvancedOptions} sx={{ mt: 1.5 }}>
                  <QRControls options={qrOptions} onChange={setQROptions} />
                </Collapse>
              )}
            </Box>
          </Stack>
        </Panel>

        <StickyPanel>
          <Panel initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
            <Stack spacing={1.5}>
              <Stack
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 0.5
                }}>
                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Live Canvas</Typography>
                <Stack direction="row" spacing={0.6}>
                  <Chip size="small" label={activeTab.toUpperCase()} variant="outlined" />
                  <Chip size="small" label={`${qrOptions.size}px`} variant="outlined" />
                </Stack>
              </Stack>

              <HintSurface sx={{ py: 0.8 }}>
                <Stack
                  direction="row"
                  spacing={0.6}
                  sx={{
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 0.5
                  }}>
                  <Chip
                    size="small"
                    color={scanInsights.score >= 80 ? 'success' : scanInsights.score >= 60 ? 'info' : 'warning'}
                    icon={scanInsights.score >= 80 ? <CheckCircle /> : <WarningAmber />}
                    label={`${scanInsights.score}/100`}
                  />
                  <Chip size="small" variant="outlined" label={`${scanInsights.contrastRatio.toFixed(1)}:1`} />
                  <Chip size="small" variant="outlined" label={`${scanInsights.length}ch`} />
                </Stack>
              </HintSurface>

              <QRCodeDisplay
                ref={qrRef}
                data={formattedQRData}
                options={qrOptions}
                title={getQRTitle(activeTab)}
                subtitle={getQRSubtitle(activeTab, qrData)}
              />

              <Divider />
              <QRDownload qrRef={qrRef} qrData={formattedQRData} options={qrOptions} />
            </Stack>
          </Panel>
        </StickyPanel>
      </MainGrid>

      <Drawer
        anchor="bottom"
        open={isMobile && controlsDrawerOpen}
        onClose={() => setControlsDrawerOpen(false)}
        slotProps={{
          paper: {
            sx: {
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
              border: `1px solid ${alpha(theme.palette.divider, 0.65)}`,
              borderBottom: 0,
              maxHeight: '88vh',
              p: 1.2,
              background:
                theme.palette.mode === 'dark'
                  ? `linear-gradient(160deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha('#0f172a', 0.96)} 100%)`
                  : `linear-gradient(160deg, ${alpha('#ffffff', 0.98)} 0%, ${alpha('#f8fafc', 0.98)} 100%)`,
            },
          }
        }}
      >
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
            px: 1,
            py: 0.5
          }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Advanced Styling</Typography>
          <IconButton size="small" onClick={() => setControlsDrawerOpen(false)} aria-label="Close styling panel">
            <Close fontSize="small" />
          </IconButton>
        </Stack>
        <Box sx={{ overflowY: 'auto', pb: 1 }}>
          <QRControls options={qrOptions} onChange={setQROptions} />
        </Box>
      </Drawer>
    </Root>
  );
};

export default QRGenerator;
