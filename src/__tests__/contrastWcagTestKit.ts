export interface ContrastTestCase {
  name: string;
  foreground: string;
  background: string;
  minRatio: number; // 4.5 for AA, 7 for AAA
  description: string;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  // Guarda: rgba()/nomes viram NaN -> NaN & 255 = 0 (preto silencioso).
  // Todos os pares devem ser hex #RRGGBB ja compostos sobre a superficie real.
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Cor inválida (esperado hex #RRGGBB): "${hex}"`);
  }
  const bigint = parseInt(clean, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

export function srgbToLinear(c: number): number {
  const c8 = c / 255;
  return c8 <= 0.04045 ? c8 / 12.92 : Math.pow((c8 + 0.055) / 1.055, 2.4);
}

export function luminance(r: number, g: number, b: number): number {
  const R = srgbToLinear(r);
  const G = srgbToLinear(g);
  const B = srgbToLinear(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const l1 = luminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = luminance(rgb2.r, rgb2.g, rgb2.b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
