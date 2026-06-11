import type { QROptions, ScanInsights } from '../types/qr';

interface RGB {
  r: number;
  g: number;
  b: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const hexToRgb = (hex: string): RGB | null => {
  if (!hex || hex === 'transparent') return null;
  const normalized = hex.replace('#', '');
  const fullHex =
    normalized.length === 3
      ? normalized
          .split('')
          .map(char => `${char}${char}`)
          .join('')
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(fullHex)) return null;

  const int = Number.parseInt(fullHex, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
};

const relativeLuminance = ({ r, g, b }: RGB): number => {
  const convert = (channel: number): number => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  };

  const R = convert(r);
  const G = convert(g);
  const B = convert(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
};

export const getContrastRatio = (
  fgColor: string,
  bgColor: string,
  fallbackBgColor = '#ffffff'
): number => {
  const fg = hexToRgb(fgColor);
  const bg = hexToRgb(bgColor === 'transparent' ? fallbackBgColor : bgColor);
  if (!fg || !bg) return 1;

  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
};

export const getQRScanInsights = (
  payload: string,
  options: Partial<QROptions> = {},
  themeMode: 'light' | 'dark' = 'light'
): ScanInsights => {
  if (!payload) {
    return {
      score: 0,
      status: 'No data',
      severity: 'neutral',
      contrastRatio: 1,
      length: 0,
      tips: ['Add content to evaluate QR quality.'],
    };
  }

  const length = payload.length;
  const fallbackBg = themeMode === 'dark' ? '#090f1e' : '#ffffff';
  const contrastRatio = getContrastRatio(options.fgColor ?? '#000000', options.bgColor ?? '#ffffff', fallbackBg);
  const eccScore = ({ L: 8, M: 12, Q: 16, H: 20 } as Record<string, number>)[options.level ?? 'H'] ?? 12;
  const lengthScore = clamp(40 - length / 14, 6, 40);
  const contrastScore = clamp((contrastRatio / 7) * 40, 6, 40);
  const logoPenalty =
    options.logoEnabled && options.logoImage ? clamp(((options.logoSize ?? 20) - 18) * 1.2, 0, 14) : 0;

  const rawScore = lengthScore + contrastScore + eccScore - logoPenalty;
  const score = Math.round(clamp(rawScore, 5, 100));

  const tips: string[] = [];
  if (contrastRatio < 4.5) {
    tips.push('Increase contrast between foreground and background for faster scans.');
  }
  if (length > 260) {
    tips.push('Data payload is long; consider shortening URL/text for denser QR reliability.');
  }
  if ((options.level ?? 'H') === 'L') {
    tips.push('Low ECC selected. Use Q or H for better resilience.');
  }
  if (options.logoEnabled && options.logoImage && (options.logoSize ?? 20) > 24) {
    tips.push('Logo is large. Keep it below 24% for better camera detection.');
  }
  if (!tips.length) {
    tips.push('Great setup. This QR should scan reliably on most devices.');
  }

  let status = 'Needs tuning';
  let severity = 'warning';
  if (score >= 80) {
    status = 'Excellent';
    severity = 'success';
  } else if (score >= 60) {
    status = 'Good';
    severity = 'info';
  }

  return {
    score,
    status,
    severity,
    contrastRatio,
    length,
    tips,
  };
};
