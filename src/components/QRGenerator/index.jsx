import styled from '@emotion/styled';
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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getQRScanInsights } from '../../utils/qrInsights';
import { formatQRData } from '../../utils/qrFormatters';
import QRCodeDisplay from './QRCodeDisplay';
import QRControls from './QRControls';
import QRDownload from './QRDownload';
import QRForm from './QRForm';

const TABS = [
  { value: 'url', label: 'URL', icon: <LinkIcon fontSize="small" /> },
  { value: 'text', label: 'Text', icon: <TextFields fontSize="small" /> },
  { value: 'email', label: 'Email', icon: <Email fontSize="small" /> },
  { value: 'phone', label: 'Phone', icon: <Phone fontSize="small" /> },
  { value: 'sms', label: 'SMS', icon: <Sms fontSize="small" /> },
  { value: 'wifi', label: 'Wi-Fi', icon: <Wifi fontSize="small" /> },
  { value: 'event', label: 'Event', icon: <Event fontSize="small" /> },
  { value: 'geo', label: 'Location', icon: <LocationOn fontSize="small" /> },
  { value: 'vcard', label: 'vCard', icon: <Language fontSize="small" /> },
];

const MOBILE_TAB_LABELS = {
  url: 'URL',
  text: 'Text',
  email: 'Mail',
  phone: 'Call',
  sms: 'SMS',
  wifi: 'Wi-Fi',
  event: 'Event',
  geo: 'Geo',
  vcard: 'Card',
};

const TEMPLATE_LIBRARY = {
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
    {
      label: 'Launch',
      value: {
        title: 'Product Launch Live',
        location: 'Innovation Hall, Bucharest',
        start: '2026-03-15T10:00',
        end: '2026-03-15T12:00',
      },
    },
  ],
  geo: [
    { label: 'HQ', value: { lat: '44.437825', lng: '26.097522' } },
    { label: 'Airport', value: { lat: '44.571111', lng: '26.085000' } },
  ],
  vcard: [
    {
      label: 'Business Card',
      value: {
        name: 'Alex Mihalascu',
        email: 'hello@mhlsq.ro',
        phone: '+40740111222',
        address: 'Bucharest, Romania',
        company: 'MHLSQ SOFTWARE',
        title: 'Founder',
      },
    },
  ],
};

const cloneData = value => {
  if (typeof value === 'string') return value;
  return JSON.parse(JSON.stringify(value));
};

const Root = styled(Box)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  padding: theme.spacing(1.2),
  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(2.5),
  },
}));

const Hero = styled(motion.div)(({ theme }) => ({
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
  paddingBottom: theme.spacing(2.5),
  marginBottom: theme.spacing(2.5),
}));

const MainGrid = styled(Box)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing(2.2),
  gridTemplateColumns: '1fr',
  [theme.breakpoints.up('lg')]: {
    gridTemplateColumns: 'minmax(0, 1.05fr) minmax(380px, 0.95fr)',
  },
}));

const Panel = styled(motion.div)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  overflow: 'hidden',
  contain: 'content',
  contentVisibility: 'auto',
  containIntrinsicSize: '520px',
  borderRadius: 20,
  border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.35 : 0.8)}`,
  background:
    theme.palette.mode === 'dark'
      ? `linear-gradient(155deg, ${alpha(theme.palette.background.paper, 0.84)} 0%, ${alpha('#0f172a', 0.88)} 100%)`
      : `linear-gradient(155deg, ${alpha('#ffffff', 0.9)} 0%, ${alpha('#f8fafc', 0.95)} 100%)`,
  backdropFilter: 'blur(8px)',
  boxShadow:
    theme.palette.mode === 'dark'
      ? `0 16px 44px ${alpha('#020617', 0.45)}`
      : `0 16px 44px ${alpha('#0f172a', 0.1)}`,
  padding: theme.spacing(2),
  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(2.5),
  },
}));

const StickyPanel = styled(Box)(({ theme }) => ({
  [theme.breakpoints.up('lg')]: {
    position: 'sticky',
    top: 102,
    alignSelf: 'start',
  },
}));

const TypeTabs = styled(Tabs)(({ theme }) => ({
  minHeight: 44,
  '.MuiTabs-flexContainer': {
    gap: 8,
  },
  '.MuiTabs-indicator': {
    height: 2,
    borderRadius: 2,
  },
  '.MuiTab-root': {
    minHeight: 44,
    borderRadius: 10,
    minWidth: 'auto',
    padding: '8px 12px',
    textTransform: 'none',
    fontWeight: 600,
    color: theme.palette.text.secondary,
    '&.Mui-selected': {
      color: theme.palette.primary.main,
      backgroundColor: alpha(theme.palette.primary.main, 0.1),
    },
    [theme.breakpoints.down('sm')]: {
      minHeight: 38,
      padding: '6px 10px',
      fontSize: '0.78rem',
    },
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
  top: 76,
  zIndex: 20,
  marginBottom: theme.spacing(1.2),
  padding: theme.spacing(0.8),
  borderRadius: 14,
  border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.35 : 0.8)}`,
  background: alpha(theme.palette.background.paper, 0.84),
  backdropFilter: 'blur(8px)',
}));

const getInitialDataForTab = tab => {
  switch (tab) {
    case 'wifi':
      return { ssid: '', password: '', encryption: 'WPA' };
    case 'vcard':
      return { name: '', email: '', phone: '', address: '', company: '', title: '' };
    case 'sms':
      return { phone: '', message: '' };
    case 'event':
      return { title: '', location: '', start: '', end: '' };
    case 'geo':
      return { lat: '', lng: '' };
    default:
      return '';
  }
};

const getIconForType = type => {
  switch (type) {
    case 'url':
      return <LinkIcon fontSize="small" />;
    case 'text':
      return <TextFields fontSize="small" />;
    case 'email':
      return <Email fontSize="small" />;
    case 'phone':
      return <Phone fontSize="small" />;
    case 'sms':
      return <Sms fontSize="small" />;
    case 'wifi':
      return <Wifi fontSize="small" />;
    case 'event':
      return <Event fontSize="small" />;
    case 'geo':
      return <LocationOn fontSize="small" />;
    case 'vcard':
      return <Language fontSize="small" />;
    default:
      return <QrCode2 fontSize="small" />;
  }
};

const getHistoryLabel = item => {
  const { type, data } = item;
  if (typeof data === 'string') return data.slice(0, 20) + (data.length > 20 ? '...' : '');
  switch (type) {
    case 'wifi':
      return data?.ssid || 'Wi-Fi';
    case 'vcard':
      return data?.name || 'Contact';
    case 'sms':
      return data?.phone || 'SMS';
    case 'event':
      return data?.title || 'Event';
    case 'geo':
      return data?.lat && data?.lng ? `${data.lat}, ${data.lng}` : 'Location';
    default:
      return type;
  }
};

const getQRTitle = activeTab => {
  switch (activeTab) {
    case 'url':
      return 'Website QR';
    case 'text':
      return 'Text QR';
    case 'email':
      return 'Email QR';
    case 'phone':
      return 'Phone QR';
    case 'sms':
      return 'SMS QR';
    case 'wifi':
      return 'Wi-Fi QR';
    case 'event':
      return 'Event QR';
    case 'geo':
      return 'Location QR';
    case 'vcard':
      return 'Contact QR';
    default:
      return 'QR Code';
  }
};

const getQRSubtitle = (activeTab, data) => {
  if (!data) return 'Configure content from the Builder panel.';
  if (typeof data === 'string') return data.length > 42 ? `${data.slice(0, 42)}...` : data;
  switch (activeTab) {
    case 'wifi':
      return data.ssid ? `Network: ${data.ssid}` : 'Wi-Fi credentials';
    case 'vcard':
      return data.name || 'Contact card';
    case 'sms':
      return data.phone ? `Recipient: ${data.phone}` : 'SMS payload';
    case 'event':
      return data.title || 'Calendar event';
    case 'geo':
      return data.lat && data.lng ? `${data.lat}, ${data.lng}` : 'Coordinates';
    default:
      return 'Custom content';
  }
};

const QRGenerator = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const previousMode = useRef(theme.palette.mode);
  const tabsRef = useRef(null);
  const qrRef = useRef(null);

  const defaultOptions = useMemo(
    () => ({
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

  const [activeTab, setActiveTab] = useState('url');
  const [qrData, setQRData] = useState('');
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [mobileView, setMobileView] = useState('builder');
  const [controlsDrawerOpen, setControlsDrawerOpen] = useState(false);
  const [showBuilderExtras, setShowBuilderExtras] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      const raw = localStorage.getItem('qrHistory');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [qrOptions, setQROptions] = useState(() => {
    try {
      const raw = localStorage.getItem('qrOptions');
      return raw ? { ...defaultOptions, ...JSON.parse(raw) } : defaultOptions;
    } catch {
      return defaultOptions;
    }
  });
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

  useEffect(() => {
    localStorage.setItem('qrHistory', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('qrOptions', JSON.stringify(qrOptions));
  }, [qrOptions]);

  useEffect(() => {
    setQROptions(prev => ({
      ...defaultOptions,
      ...prev,
      ...(prev.bgColor === (previousMode.current === 'dark' ? '#101a2f' : '#FFFFFF')
        ? { bgColor: defaultOptions.bgColor }
        : {}),
      ...(prev.fgColor === (previousMode.current === 'dark' ? '#F8FAFC' : '#0F172A')
        ? { fgColor: defaultOptions.fgColor }
        : {}),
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
      const activeWidth = active.getBoundingClientRect().width;
      const left = active.offsetLeft - width / 2 + activeWidth / 2;
      scroller.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }, 80);

    return () => clearTimeout(timer);
  }, [activeTab]);

  const formattedQRData = useMemo(() => formatQRData(activeTab, qrData), [activeTab, qrData]);
  const scanInsights = useMemo(
    () => getQRScanInsights(formattedQRData, qrOptions, theme.palette.mode),
    [formattedQRData, qrOptions, theme.palette.mode]
  );

  useEffect(() => {
    if (!formattedQRData) return;
    const isEmptyObject = typeof qrData === 'object' && Object.values(qrData || {}).every(v => !v);
    if (!qrData || isEmptyObject) return;

    const timer = setTimeout(() => {
      const historyItem = {
        id: Date.now(),
        type: activeTab,
        data: qrData,
        timestamp: new Date().toISOString(),
      };

      setHistory(prev => {
        const duplicate = prev.find(
          item =>
            item.type === activeTab &&
            (typeof qrData === 'string'
              ? item.data === qrData
              : JSON.stringify(item.data) === JSON.stringify(qrData))
        );
        if (duplicate) {
          return [
            { ...duplicate, timestamp: new Date().toISOString() },
            ...prev.filter(item => item.id !== duplicate.id),
          ].slice(0, 10);
        }
        return [historyItem, ...prev].slice(0, 10);
      });
    }, 700);

    return () => clearTimeout(timer);
  }, [activeTab, formattedQRData, qrData]);

  const selectTab = tab => {
    setActiveTab(tab);
    setQRData(getInitialDataForTab(tab));
  };

  const onTabChange = (_, tab) => {
    selectTab(tab);
  };

  const loadFromHistory = item => {
    setActiveTab(item.type);
    setQRData(item.data);
  };

  const applyTemplate = useCallback(template => {
    setQRData(cloneData(template.value));
  }, []);

  const randomizeStyle = useCallback(() => {
    const palette = [
      { fgColor: '#0f172a', bgColor: '#ffffff' },
      { fgColor: '#115e59', bgColor: '#ecfeff' },
      { fgColor: '#7c2d12', bgColor: '#fff7ed' },
      { fgColor: '#4c1d95', bgColor: '#f5f3ff' },
      { fgColor: '#f8fafc', bgColor: '#0f172a' },
    ];
    const selected = palette[Math.floor(Math.random() * palette.length)];
    const ecc = ['M', 'Q', 'H'][Math.floor(Math.random() * 3)];
    const cornerRadius = [0, 4, 8, 12, 16, 20][Math.floor(Math.random() * 6)];

    setQROptions(prev => ({
      ...prev,
      ...selected,
      level: ecc,
      cornerRadius,
      includeMargin: Math.random() > 0.25,
    }));
  }, []);

  const resetCurrentForm = useCallback(() => {
    setQRData(getInitialDataForTab(activeTab));
  }, [activeTab]);

  useEffect(() => {
    const onKeyDown = event => {
      const targetTag = event.target?.tagName?.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea') return;

      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'r') {
        event.preventDefault();
        randomizeStyle();
      }
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'd') {
        event.preventDefault();
        if (availableTemplates[0]) applyTemplate(availableTemplates[0]);
      }
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        resetCurrentForm();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyTemplate, availableTemplates, randomizeStyle, resetCurrentForm]);

  return (
    <Root>
      <Hero initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Stack spacing={1.6}>
          <Box>
            <Typography variant="overline" sx={{ letterSpacing: '0.14em', color: 'text.secondary' }}>
              QR LAB STUDIO
            </Typography>
            <Typography variant="h1" sx={{ mt: 0.4, fontSize: { xs: '1.9rem', md: '2.5rem' } }}>
              Rebuild how people scan your content.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.8, maxWidth: 680 }}>
              Configure payloads, style every detail, then export or share instantly. The entire
              generator is optimized for mobile and desktop workflows.
            </Typography>
          </Box>
        </Stack>
      </Hero>

      {isMobile && (
        <MobileSwitcher>
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              size="small"
              variant={mobileView === 'builder' ? 'contained' : 'outlined'}
              startIcon={<Tune fontSize="small" />}
              onClick={() => setMobileView('builder')}
            >
              Builder
            </Button>
            <Button
              fullWidth
              size="small"
              variant={mobileView === 'preview' ? 'contained' : 'outlined'}
              startIcon={<QrCode2 fontSize="small" />}
              onClick={() => setMobileView('preview')}
            >
              Preview
            </Button>
          </Stack>
        </MobileSwitcher>
      )}

      <MainGrid>
        {(!isMobile || mobileView === 'builder') && (
        <Panel initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                <QrCode2 fontSize="small" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Builder
                </Typography>
              </Stack>
              <Chip size="small" label={TABS.find(tab => tab.value === activeTab)?.label || 'QR'} />
            </Stack>

            {!isMobile && (
              <Box ref={tabsRef}>
                <TypeTabs
                  value={activeTab}
                  onChange={onTabChange}
                  variant="scrollable"
                  scrollButtons={false}
                  allowScrollButtonsMobile
                  aria-label="QR type tabs"
                >
                  {TABS.map(tab => (
                    <Tab
                      key={tab.value}
                      value={tab.value}
                      icon={tab.icon}
                      iconPosition="start"
                      label={tab.label}
                    />
                  ))}
                </TypeTabs>
              </Box>
            )}

            {isMobile && (
              <HintSurface>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 0.8 }}>
                  {TABS.map(tab => (
                    <Button
                      key={tab.value}
                      size="small"
                      variant={activeTab === tab.value ? 'contained' : 'outlined'}
                      onClick={() => selectTab(tab.value)}
                      sx={{
                        minWidth: 0,
                        minHeight: 44,
                        px: 0.8,
                        fontSize: '0.74rem',
                        lineHeight: 1.1,
                        whiteSpace: 'normal',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.3,
                      }}
                    >
                      {tab.icon}
                      {MOBILE_TAB_LABELS[tab.value] || tab.label}
                    </Button>
                  ))}
                </Box>
              </HintSurface>
            )}

            {isMobile && (
              <Button
                size="small"
                variant="text"
                endIcon={showBuilderExtras ? <ExpandLess /> : <ExpandMore />}
                onClick={() => setShowBuilderExtras(prev => !prev)}
                sx={{ alignSelf: 'flex-start', mt: -0.4 }}
              >
                {showBuilderExtras ? 'Hide tools' : 'Show tools'}
              </Button>
            )}

            <Collapse in={!isMobile || showBuilderExtras}>
              <Stack spacing={1.2}>
                <HintSurface>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'stretch', sm: 'center' }}>
                    <Button size="small" variant="outlined" startIcon={<Bolt />} onClick={randomizeStyle}>
                      Random Style
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<AutoFixHigh />}
                      onClick={() => availableTemplates[0] && applyTemplate(availableTemplates[0])}
                      disabled={!availableTemplates.length}
                    >
                      Load Demo
                    </Button>
                    <Button size="small" variant="outlined" startIcon={<RestartAlt />} onClick={resetCurrentForm}>
                      Clear Current
                    </Button>
                  </Stack>
                  {!isMobile && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.9 }}>
                      Shortcuts: `Ctrl+Shift+R` random style, `Ctrl+Shift+D` demo payload, `Ctrl+Shift+K` clear.
                    </Typography>
                  )}
                </HintSurface>

                {availableTemplates.length > 0 && (
                  <HintSurface>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, flexWrap: 'wrap' }}>
                      <InfoOutlined sx={{ fontSize: 16 }} />
                      <Typography variant="subtitle2">Smart Templates</Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.8} sx={{ overflowX: 'auto', pb: 0.3 }}>
                      {availableTemplates.map(template => (
                        <Chip
                          key={template.label}
                          size="small"
                          label={template.label}
                          clickable
                          variant="outlined"
                          onClick={() => applyTemplate(template)}
                        />
                      ))}
                    </Stack>
                  </HintSurface>
                )}

                {history.length > 0 && (
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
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
                        <Chip
                          key={item.id}
                          size="small"
                          icon={getIconForType(item.type)}
                          label={getHistoryLabel(item)}
                          variant="outlined"
                          clickable
                          onClick={() => loadFromHistory(item)}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Collapse>

            <QRForm type={activeTab} data={qrData} onChange={setQRData} />

            <Box>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <Button
                  variant={isMobile ? 'contained' : showAdvancedOptions ? 'contained' : 'outlined'}
                  startIcon={<Tune fontSize="small" />}
                  onClick={() => {
                    if (isMobile) {
                      setControlsDrawerOpen(true);
                    } else {
                      setShowAdvancedOptions(prev => !prev);
                    }
                  }}
                >
                  {isMobile
                    ? 'Open Styling Panel'
                    : showAdvancedOptions
                    ? 'Hide Advanced Styling'
                    : 'Open Advanced Styling'}
                </Button>
                {isMobile && (
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<QrCode2 fontSize="small" />}
                    onClick={() => setMobileView('preview')}
                  >
                    View Preview
                  </Button>
                )}
              </Stack>

              {!isMobile && (
                <Collapse in={showAdvancedOptions} sx={{ mt: 1.5 }}>
                  <QRControls options={qrOptions} onChange={setQROptions} />
                </Collapse>
              )}
            </Box>
          </Stack>
        </Panel>
        )}

        {(!isMobile || mobileView === 'preview') && (
        <StickyPanel>
          <Panel initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Live Canvas
                </Typography>
                <Stack direction="row" spacing={0.8}>
                  <Chip size="small" label={activeTab.toUpperCase()} variant="outlined" />
                  <Chip size="small" label={`${qrOptions.size}px`} variant="outlined" />
                </Stack>
              </Stack>
              <HintSurface>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={0.8}
                  alignItems={{ xs: 'stretch', sm: 'center' }}
                  sx={{
                    '& .MuiChip-root': {
                      width: { xs: '100%', sm: 'auto' },
                      justifyContent: { xs: 'space-between', sm: 'center' },
                    },
                  }}
                >
                  <Chip
                    size="small"
                    color={scanInsights.score >= 80 ? 'success' : scanInsights.score >= 60 ? 'info' : 'warning'}
                    icon={scanInsights.score >= 80 ? <CheckCircle /> : <WarningAmber />}
                    label={`Scan ${scanInsights.score}/100`}
                  />
                  <Chip size="small" variant="outlined" label={`Contrast ${scanInsights.contrastRatio.toFixed(1)}:1`} />
                  <Chip size="small" variant="outlined" label={`${scanInsights.length} chars`} />
                </Stack>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.7 }}>
                  {scanInsights.tips[0]}
                </Typography>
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

              {isMobile && (
                <Button
                  variant="outlined"
                  startIcon={<Tune fontSize="small" />}
                  onClick={() => setMobileView('builder')}
                >
                  Back To Builder
                </Button>
              )}
            </Stack>
          </Panel>
        </StickyPanel>
        )}
      </MainGrid>

      <Drawer
        anchor="bottom"
        open={isMobile && controlsDrawerOpen}
        onClose={() => setControlsDrawerOpen(false)}
        PaperProps={{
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
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 1, py: 0.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Advanced Styling
          </Typography>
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
