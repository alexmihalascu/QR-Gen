import type { QRTabType, QRData, WifiData, VCardData, SmsData, EventData, GeoData } from '../types/qr';

const generateUID = (): string => {
  return 'qr-' + Date.now() + '@qrgenerator.com';
};

const formatDateTime = (date: string | Date): string => {
  if (!date) return '';
  const d = new Date(date);
  const pad = (n: number): string => n.toString().padStart(2, '0');

  return [
    d.getFullYear(),
    pad(d.getMonth() + 1),
    pad(d.getDate()),
    'T',
    pad(d.getHours()),
    pad(d.getMinutes()),
    '00'
  ].join('');
};

export const formatQRData = (type: QRTabType, data: QRData): string => {
  if (!data) return '';

  switch (type) {
    case 'url':
      return typeof data === 'string'
        ? data.startsWith('http') ? data : `https://${data}`
        : '';

    case 'wifi': {
      const d = data as WifiData;
      if (!d?.ssid) return '';
      return `WIFI:T:${d.encryption};S:${d.ssid}${d.password ? `;P:${d.password}` : ''};H:false;;`;
    }

    case 'email':
      return typeof data === 'string' ? `mailto:${data}` : '';

    case 'phone':
      return typeof data === 'string' ? `tel:${data}` : '';

    case 'vcard':
      return typeof data === 'object' ? formatVCard(data as VCardData) : '';

    case 'sms': {
      const d = data as SmsData;
      if (!d?.phone) return '';
      return `smsto:${d.phone}${d.message ? `:${d.message}` : ''}`;
    }

    case 'event': {
      const d = data as EventData;
      if (!d?.title || !d?.start || !d?.end) return '';
      return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//QR Generator//EN',
        'BEGIN:VEVENT',
        `UID:${generateUID()}`,
        `DTSTAMP:${formatDateTime(new Date())}Z`,
        `DTSTART:${formatDateTime(d.start)}Z`,
        `DTEND:${formatDateTime(d.end)}Z`,
        `SUMMARY:${d.title.replace(/[,;\\]/g, '\\$&')}`,
        d.description ? `DESCRIPTION:${d.description.replace(/[,;\\]/g, '\\$&')}` : '',
        d.location ? `LOCATION:${d.location.replace(/[,;\\]/g, '\\$&')}` : '',
        'END:VEVENT',
        'END:VCALENDAR'
      ].filter(Boolean).join('\r\n');
    }

    case 'geo': {
      const d = data as GeoData;
      if (!d?.lat || !d?.lng) return '';
      return `geo:${d.lat},${d.lng}`;
    }

    default:
      return typeof data === 'string' ? data : '';
  }
};

const formatVCard = (data: VCardData): string => {
  if (!data.name) return '';

  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${data.name}`,
  ];

  if (data.email) vcard.push(`EMAIL:${data.email}`);
  if (data.phone) vcard.push(`TEL:${data.phone}`);
  if (data.address) vcard.push(`ADR:;;${data.address}`);
  if (data.company) vcard.push(`ORG:${data.company}`);
  if (data.title) vcard.push(`TITLE:${data.title}`);

  vcard.push('END:VCARD');

  return vcard.join('\r\n');
};
