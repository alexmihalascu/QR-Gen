import type { JSX } from 'react';
import { styled } from '@mui/material/styles';
import {
  Email,
  Facebook,
  GitHub,
  Instagram,
  LinkedIn,
  Link as LinkIcon,
  LocationOn,
  Lock,
  MyLocation,
  Person,
  Phone,
  Visibility,
  VisibilityOff,
  Wifi,
} from '@mui/icons-material';
import {
  alpha,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import { Draggable, Map, Marker } from 'pigeon-maps';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { debounce } from '../../utils/debounce';
import { getCountries, getCountryCallingCode } from 'libphonenumber-js';
import type { QRTabType, QRData, WifiData, VCardData, SmsData, EventData, GeoData } from '../../types/qr';

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

interface CountryOption {
  code: string;
  label: string;
  phone: string;
  flag: string;
}

const getFormattedCountries = (): CountryOption[] => {
  return getCountries()
    .map(country => ({
      code: country,
      label: regionNames.of(country) ?? country,
      phone: getCountryCallingCode(country) as string,
      flag: country
        .toUpperCase()
        .replace(/./g, char => String.fromCodePoint(char.charCodeAt(0) + 127397)),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
};

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
}

const PhoneInput = ({ value, onChange }: PhoneInputProps): JSX.Element => {
  const [countries] = useState<CountryOption[]>(getFormattedCountries);
  const [country, setCountry] = useState<CountryOption>(countries.find(c => c.code === 'RO') || countries[0]);
  const [localNumber, setLocalNumber] = useState('');
  const theme = useTheme();

  useEffect(() => {
    onChange(`+${country.phone}${localNumber}`);
  }, [country, localNumber, onChange]);

  useEffect(() => {
    if (!value || typeof value !== 'string') return;
    const sortedCountries = [...countries].sort((a, b) => b.phone.length - a.phone.length);
    const matchedCountry =
      sortedCountries.find(item => value.startsWith(`+${item.phone}`)) ||
      countries.find(item => item.code === 'RO') ||
      countries[0];
    const numberWithoutPrefix = value.replace(`+${matchedCountry.phone}`, '');
    setCountry(matchedCountry);
    setLocalNumber(numberWithoutPrefix.replace(/[^\d]/g, ''));
  }, [value, countries]);

  return (
    <Stack spacing={2}>
      <Autocomplete
        options={countries}
        value={country}
        onChange={(_, newValue) => setCountry(newValue || countries[0])}
        getOptionLabel={option => `${option.flag} ${option.label} (+${option.phone})`}
        renderInput={params => <StyledInput {...params} label="Country" fullWidth />}
        renderOption={(props, option) => (
          <Box component="li" {...props}>
            <Box component="span" sx={{ mr: 2 }}>{option.flag}</Box>
            {option.label} (+{option.phone})
          </Box>
        )}
      />
      <StyledInput
        label="Phone Number"
        value={localNumber}
        onChange={e => setLocalNumber(e.target.value.replace(/[^\d]/g, ''))}
        fullWidth
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Phone />
                <Box component="span" sx={{ ml: 1, color: theme.palette.text.secondary }}>
                  +{country.phone}
                </Box>
              </InputAdornment>
            ),
          },
        }}
      />
    </Stack>
  );
};

interface LocationFormProps {
  data: GeoData;
  onChange: (data: GeoData) => void;
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

type PigeonPayload = { latLng?: [number, number]; anchor?: [number, number] } | [number, number] | null;

const LocationForm = ({ data, onChange }: LocationFormProps): JSX.Element => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [center, setCenter] = useState<[number, number]>([
    data?.lat ? Number(data.lat) : 44.42716,
    data?.lng ? Number(data.lng) : 26.10249,
  ]);
  const dataRef = useRef<GeoData>(data);
  dataRef.current = data;
  const onChangeRef = useRef<(data: GeoData) => void>(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const handleOnline = (): void => setIsOffline(false);
    const handleOffline = (): void => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getAddressFromCoordinates = async (lat: number, lng: number): Promise<string> => {
    if (!navigator.onLine) throw new Error('No internet connection');
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?` +
        new URLSearchParams({ format: 'json', lat: String(lat), lon: String(lng) })
    );
    if (!response.ok) throw new Error('Failed to fetch address');
    const result = await response.json() as NominatimResult;
    return result.display_name;
  };

  const handleMarkerDrag = async ([lat, lng]: [number, number]): Promise<void> => {
    if (isOffline) { setError('Cannot fetch address details: No internet connection'); return; }
    setLoading(true);
    setQuery('');
    try {
      const address = await getAddressFromCoordinates(lat, lng);
      onChange({ ...data, lat: lat.toFixed(6), lng: lng.toFixed(6), address: address || '' });
      setCenter([lat, lng]);
      setError(null);
    } catch {
      setError('Failed to fetch address details. Please check your internet connection.');
    } finally { setLoading(false); }
  };

  const getCurrentLocation = (): void => {
    if (!window.isSecureContext) { setError('Location services require HTTPS.'); return; }
    if (!('geolocation' in navigator)) { setError('Geolocation is not supported by your browser'); return; }
    if (isOffline) { setError('Cannot get location details: No internet connection'); return; }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async position => {
        const { latitude, longitude } = position.coords;
        try {
          const address = await getAddressFromCoordinates(latitude, longitude);
          onChange({ ...data, lat: latitude.toFixed(6), lng: longitude.toFixed(6), address: address || '' });
          setCenter([latitude, longitude]);
          setError(null);
        } catch {
          setError('Got location but failed to fetch address details.');
        } finally { setLoading(false); }
      },
      geoError => {
        let errorMessage = 'Could not get location: ';
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED: errorMessage += 'Please enable location permissions.'; break;
          case geoError.POSITION_UNAVAILABLE: errorMessage += 'Location information is unavailable.'; break;
          case geoError.TIMEOUT: errorMessage += 'Request timed out.'; break;
          default: errorMessage += geoError.message;
        }
        setError(errorMessage);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const resolveLatLng = (payload: PigeonPayload): [number, number] | null => {
    if (!payload) return null;
    if (Array.isArray(payload)) return payload as [number, number];
    if (Array.isArray((payload as { latLng?: [number, number] }).latLng)) return (payload as { latLng: [number, number] }).latLng;
    if (Array.isArray((payload as { anchor?: [number, number] }).anchor)) return (payload as { anchor: [number, number] }).anchor;
    return null;
  };

  const handleMapClick = async (payload: PigeonPayload): Promise<void> => {
    const latLng = resolveLatLng(payload);
    if (!latLng) return;
    const [lat, lng] = latLng;
    if (isOffline) { setError('Cannot fetch address details: No internet connection'); return; }
    setLoading(true);
    setQuery('');
    try {
      const address = await getAddressFromCoordinates(lat, lng);
      onChange({ ...data, lat: lat.toFixed(6), lng: lng.toFixed(6), address: address || '' });
      setCenter([lat, lng]);
      setError(null);
    } catch {
      setError('Failed to fetch address details. Please check your internet connection.');
    } finally { setLoading(false); }
  };

  const debouncedSearch = useMemo(
    () =>
      debounce(async (searchQuery: string) => {
        if (searchQuery.length < 3) return;
        if (!navigator.onLine) { setError('Cannot search address: No internet connection'); return; }
        setLoading(true);
        setError(null);
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?` +
              new URLSearchParams({ format: 'json', q: searchQuery, limit: '1' })
          );
          if (!response.ok) throw new Error('Search request failed');
          const results = await response.json() as NominatimResult[];
          if (results?.[0]) {
            const { lat, lon, display_name } = results[0];
            const newLat = Number(lat);
            const newLng = Number(lon);
            onChangeRef.current({ ...dataRef.current, lat: newLat.toFixed(6), lng: newLng.toFixed(6), address: display_name });
            setCenter([newLat, newLng]);
            setError(null);
          } else {
            setError('No results found for this address');
          }
        } catch {
          setError('Failed to search location. Please check your internet connection.');
        } finally { setLoading(false); }
      }, 700),
    []
  );

  useEffect(() => {
    if (query.length >= 3) debouncedSearch(query);
    return () => debouncedSearch.cancel();
  }, [query, debouncedSearch]);

  return (
    <Stack spacing={3}>
      <StyledInput
        label="Search Address"
        value={query}
        onChange={e => setQuery(e.target.value)}
        error={!!error}
        helperText={error || (isOffline ? 'Currently offline - some features may be limited' : 'Enter at least 3 characters to search')}
        fullWidth
        slotProps={{
          input: {
            startAdornment: <InputAdornment position="start"><LocationOn /></InputAdornment>,
            endAdornment: loading ? <InputAdornment position="end"><CircularProgress size={20} /></InputAdornment> : null,
          },
        }}
      />
      <Button variant="outlined" onClick={getCurrentLocation} startIcon={<MyLocation />} disabled={loading} fullWidth>
        Use Current Location
      </Button>
      <Box sx={{ width: '100%', height: { xs: 220, sm: 280, md: 300 }, borderRadius: 2, overflow: 'hidden', border: theme => `1px solid ${theme.palette.divider}` }}>
        <Map defaultCenter={center} center={center} defaultZoom={11} onClick={handleMapClick as (payload: unknown) => void}>
          {/* Marker itself has no drag support in pigeon-maps; Draggable is the
              overlay that provides it, so the pin is wrapped rather than bare. */}
          <Draggable
            anchor={[Number(data?.lat) || center[0], Number(data?.lng) || center[1]]}
            onDragEnd={handleMarkerDrag}
          >
            <Marker width={50} color="#FF0000" />
          </Draggable>
        </Map>
      </Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <StyledInput label="Latitude" type="number" value={data?.lat || ''} onChange={e => onChange({ ...data, lat: e.target.value })} fullWidth />
        <StyledInput label="Longitude" type="number" value={data?.lng || ''} onChange={e => onChange({ ...data, lng: e.target.value })} fullWidth />
      </Stack>
      {data?.address && (
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mt: 1,
            p: 1.5,
            borderRadius: 1,
            bgcolor: theme => alpha(theme.palette.background.paper, 0.5)
          }}>
          📍 {data?.address || 'No location selected'}
        </Typography>
      )}
    </Stack>
  );
};

const StyledInput = styled(TextField)(({ theme }) => ({
  '.MuiOutlinedInput-root': {
    borderRadius: 14,
    backgroundColor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.7 : 0.85),
    backdropFilter: 'blur(8px)',
    transition: theme.transitions.create(['background-color', 'box-shadow', 'border-color']),
    '& .MuiOutlinedInput-notchedOutline': { borderColor: alpha(theme.palette.divider, 0.75) },
    '&:hover': {
      backgroundColor: theme.palette.background.paper,
      '& .MuiOutlinedInput-notchedOutline': { borderColor: alpha(theme.palette.primary.main, 0.5) },
    },
    '&.Mui-focused': {
      backgroundColor: theme.palette.background.paper,
      boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.18)}`,
    },
  },
  '.MuiInputLabel-root': { color: theme.palette.text.secondary },
  '.MuiOutlinedInput-input': { color: theme.palette.text.primary, minWidth: 0 },
  '.MuiInputAdornment-root': { color: theme.palette.text.secondary },
  '.MuiIconButton-root': { color: theme.palette.text.secondary },
}));

interface SocialButtonProps {
  bgcolor?: string;
}

const SocialButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'bgcolor',
})<SocialButtonProps>(({ theme, bgcolor }) => ({
  background: bgcolor,
  color: theme.palette.common.white,
  padding: theme.spacing(1),
  transition: theme.transitions.create(['transform', 'box-shadow']),
  '&:hover': { background: bgcolor, transform: 'scale(1.1)', boxShadow: theme.shadows[4] },
}));

const FormContainer = styled(motion.div)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  background:
    theme.palette.mode === 'dark'
      ? `linear-gradient(160deg, ${alpha(theme.palette.background.paper, 0.8)} 0%, ${alpha('#0f172a', 0.85)} 100%)`
      : `linear-gradient(160deg, ${alpha('#ffffff', 0.9)} 0%, ${alpha('#f8fafc', 0.96)} 100%)`,
  border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.34 : 0.8)}`,
  backdropFilter: 'blur(10px)',
  borderRadius: 18,
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: { padding: theme.spacing(3) },
  boxShadow: theme.palette.mode === 'dark' ? '0 14px 36px rgba(2, 6, 23, 0.45)' : '0 14px 36px rgba(15, 23, 42, 0.08)',
}));

const StyledSelect = styled(Select)(({ theme }) => ({
  borderRadius: 14,
  backgroundColor: alpha(theme.palette.background.paper, 0.82),
  backdropFilter: 'blur(8px)',
  '& .MuiSelect-select': { color: theme.palette.text.primary },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.divider },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.text.secondary },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.primary.main },
}));

interface QRFormProps {
  type: QRTabType;
  data: QRData;
  onChange: (data: QRData) => void;
}

const QRForm = ({ type, data, onChange }: QRFormProps): JSX.Element => {
  const [showPassword, setShowPassword] = useState(false);
  const theme = useTheme();
  const dataRef = useRef<QRData>(data);
  dataRef.current = data;
  const onChangeRef = useRef<(data: QRData) => void>(onChange);
  onChangeRef.current = onChange;

  const handleVcardPhone = useCallback((phone: string): void => {
    onChangeRef.current({ ...(dataRef.current as VCardData), phone });
  }, []);

  const handleSmsPhone = useCallback((phone: string): void => {
    onChangeRef.current({ ...(dataRef.current as SmsData), phone });
  }, []);

  useEffect(() => {
    const wifiData = data as WifiData;
    if (type === 'wifi' && !wifiData?.ssid) {
      onChange({ ssid: '', password: '', encryption: 'WPA' });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const handleSocialClick = (prefix: string): void => {
    const username = (data as string).replace(
      /^(?:https?:\/\/)?((?:www\.)?(?:linkedin\.com\/in\/|instagram\.com\/|facebook\.com\/|github\.com\/))?/,
      ''
    );
    onChange(prefix + username);
  };

  const renderSocialButtons = (): JSX.Element => (
    <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
      <Tooltip title="LinkedIn Profile">
        <SocialButton size="small" bgcolor={theme.palette.mode === 'dark' ? '#0A66C2' : '#0077B5'} onClick={() => handleSocialClick('https://linkedin.com/in/')}>
          <LinkedIn />
        </SocialButton>
      </Tooltip>
      <Tooltip title="Instagram Profile">
        <SocialButton size="small" bgcolor={theme.palette.mode === 'dark' ? '#E1306C' : '#E4405F'} onClick={() => handleSocialClick('https://instagram.com/')}>
          <Instagram />
        </SocialButton>
      </Tooltip>
      <Tooltip title="Facebook Profile">
        <SocialButton size="small" bgcolor="#1877F2" onClick={() => handleSocialClick('https://facebook.com/')}>
          <Facebook />
        </SocialButton>
      </Tooltip>
      <Tooltip title="GitHub Profile">
        <SocialButton size="small" aria-label="GitHub Profile" bgcolor={theme.palette.mode === 'dark' ? '#333' : '#181717'} onClick={() => handleSocialClick('https://github.com/')}>
          <GitHub />
        </SocialButton>
      </Tooltip>
    </Stack>
  );

  const renderForm = (): JSX.Element => {
    switch (type) {
      case 'wifi': {
        const d = data as WifiData;
        return (
          <form onSubmit={e => e.preventDefault()}>
            <Stack spacing={3}>
              <StyledInput
                label="Network Name (SSID)"
                value={d.ssid || ''}
                onChange={e => onChange({ ...d, ssid: e.target.value })}
                fullWidth
                autoComplete="off"
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><Wifi /></InputAdornment> } }}
              />
              <StyledInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={d.password || ''}
                onChange={e => onChange({ ...d, password: e.target.value })}
                fullWidth
                autoComplete="new-password"
                slotProps={{
                  input: {
                    startAdornment: <InputAdornment position="start"><Lock /></InputAdornment>,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <FormControl fullWidth>
                <InputLabel sx={{ color: theme.palette.text.secondary }}>Security Type</InputLabel>
                <StyledSelect
                  variant="outlined"
                  value={d.encryption || 'WPA'}
                  label="Security Type"
                  onChange={(e: SelectChangeEvent<unknown>) => onChange({ ...d, encryption: e.target.value as string })}
                >
                  <MenuItem value="WPA">WPA/WPA2/WPA3</MenuItem>
                  <MenuItem value="WEP">WEP</MenuItem>
                  <MenuItem value="nopass">No Password</MenuItem>
                </StyledSelect>
              </FormControl>
            </Stack>
          </form>
        );
      }

      case 'url':
        return (
          <Box>
            <StyledInput
              label="Enter URL"
              value={data as string}
              onChange={e => onChange(e.target.value)}
              fullWidth
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><LinkIcon /></InputAdornment> } }}
            />
            {renderSocialButtons()}
          </Box>
        );

      case 'vcard': {
        const d = data as VCardData;
        return (
          <Stack spacing={3}>
            <StyledInput
              label="Full Name"
              value={d.name || ''}
              onChange={e => onChange({ ...d, name: e.target.value })}
              fullWidth
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><Person /></InputAdornment> } }}
            />
            <StyledInput
              label="Email"
              type="email"
              value={d.email || ''}
              onChange={e => onChange({ ...d, email: e.target.value })}
              fullWidth
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><Email /></InputAdornment> } }}
            />
            <PhoneInput value={d.phone || ''} onChange={handleVcardPhone} />
            <StyledInput
              label="Address"
              multiline
              rows={2}
              value={d.address || ''}
              onChange={e => onChange({ ...d, address: e.target.value })}
              fullWidth
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><LocationOn /></InputAdornment> } }}
            />
            <StyledInput label="Company" value={d.company || ''} onChange={e => onChange({ ...d, company: e.target.value })} fullWidth />
            <StyledInput label="Title" value={d.title || ''} onChange={e => onChange({ ...d, title: e.target.value })} fullWidth />
          </Stack>
        );
      }

      case 'phone':
        return <PhoneInput value={(data as string) || ''} onChange={onChange as (value: string) => void} />;

      case 'sms': {
        const d = data as SmsData;
        return (
          <Stack spacing={3}>
            <PhoneInput value={d?.phone || ''} onChange={handleSmsPhone} />
            <StyledInput
              label="Message"
              multiline
              rows={3}
              value={d?.message || ''}
              onChange={e => onChange({ ...d, message: e.target.value })}
              fullWidth
            />
          </Stack>
        );
      }

      case 'event': {
        const d = data as EventData;
        return (
          <Stack spacing={3}>
            <StyledInput label="Event Title" value={d?.title || ''} onChange={e => onChange({ ...d, title: e.target.value })} required fullWidth />
            <StyledInput label="Description" multiline rows={3} value={d?.description || ''} onChange={e => onChange({ ...d, description: e.target.value })} fullWidth />
            <StyledInput label="Location" value={d?.location || ''} onChange={e => onChange({ ...d, location: e.target.value })} fullWidth />
            <StyledInput label="Start Date/Time" type="datetime-local" value={d?.start || ''} onChange={e => onChange({ ...d, start: e.target.value })} required slotProps={{ inputLabel: { shrink: true } }} fullWidth />
            <StyledInput label="End Date/Time" type="datetime-local" value={d?.end || ''} onChange={e => onChange({ ...d, end: e.target.value })} required slotProps={{ inputLabel: { shrink: true } }} fullWidth />
          </Stack>
        );
      }

      case 'geo':
        return <LocationForm data={data as GeoData} onChange={onChange as (data: GeoData) => void} />;

      default:
        return (
          <StyledInput
            label={type === 'email' ? 'Enter Email' : 'Enter Text'}
            type={type === 'email' ? 'email' : 'text'}
            value={data as string}
            onChange={e => onChange(e.target.value)}
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    {type === 'email' ? <Email /> : <Person />}
                  </InputAdornment>
                ),
              },
            }}
          />
        );
    }
  };

  return (
    <FormContainer initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      {renderForm()}
    </FormContainer>
  );
};

export default QRForm;
