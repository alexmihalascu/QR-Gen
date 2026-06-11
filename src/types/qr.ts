export type QRTabType =
  | 'url'
  | 'text'
  | 'email'
  | 'phone'
  | 'sms'
  | 'wifi'
  | 'event'
  | 'geo'
  | 'vcard';

export interface WifiData {
  ssid: string;
  password: string;
  encryption: string;
}

export interface VCardData {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  company?: string;
  title?: string;
}

export interface SmsData {
  phone: string;
  message?: string;
}

export interface EventData {
  title: string;
  location?: string;
  start: string;
  end: string;
  description?: string;
}

export interface GeoData {
  lat: string;
  lng: string;
  address?: string;
}

export type QRData = string | WifiData | VCardData | SmsData | EventData | GeoData;

export interface QROptions {
  size: number;
  level: 'L' | 'M' | 'Q' | 'H';
  bgColor: string;
  fgColor: string;
  includeMargin: boolean;
  cornerRadius: number;
  logoSize: number;
  logoEnabled: boolean;
  logoImage: string | null;
  imageOverlay?: string | null;
}

export interface HistoryItem {
  id: number;
  type: QRTabType;
  data: QRData;
  timestamp: string;
}

export interface Template {
  label: string;
  value: QRData;
}

export interface ScanInsights {
  score: number;
  status: string;
  severity: string;
  contrastRatio: number;
  length: number;
  tips: string[];
}
