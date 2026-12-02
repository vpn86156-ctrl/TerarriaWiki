export const MAX_SLEEP_MINUTES = 1440;

interface ColorStop {
  minutes: number;
  hue: number;
  saturation: number;
  lightness: number;
}

const stops: ColorStop[] = [
  { minutes: 0, hue: 0, saturation: 78, lightness: 16 },
  { minutes: 180, hue: 0, saturation: 82, lightness: 19 },
  { minutes: 300, hue: 4, saturation: 86, lightness: 23 },
  { minutes: 360, hue: 9, saturation: 88, lightness: 27 },
  { minutes: 420, hue: 32, saturation: 88, lightness: 32 },
  { minutes: 480, hue: 145, saturation: 68, lightness: 35 },
  { minutes: 540, hue: 210, saturation: 78, lightness: 43 },
  { minutes: 600, hue: 255, saturation: 72, lightness: 48 },
  { minutes: 720, hue: 275, saturation: 72, lightness: 50 },
  { minutes: 840, hue: 290, saturation: 74, lightness: 50 },
  { minutes: 1020, hue: 315, saturation: 74, lightness: 51 },
  { minutes: 1230, hue: 335, saturation: 77, lightness: 52 },
  { minutes: 1440, hue: 350, saturation: 78, lightness: 52 },
];

function hslToRgb(hue: number, saturation: number, lightness: number): [number, number, number] {
  const h = hue / 360;
  const s = saturation / 100;
  const l = lightness / 100;
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const convert = (value: number) => {
    let t = value;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [convert(h + 1 / 3), convert(h), convert(h - 1 / 3)];
}

function contrastText(hue: number, saturation: number, lightness: number): string {
  const channels = hslToRgb(hue, saturation, lightness).map((channel) => {
    const value = channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return value;
  });
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  const whiteContrast = 1.05 / (luminance + 0.05);
  const darkContrast = (luminance + 0.05) / 0.05;
  return whiteContrast >= darkContrast ? '#ffffff' : '#241c2b';
}

export function getSleepColor(minutes: number) {
  const value = Math.max(0, Math.min(MAX_SLEEP_MINUTES, minutes));
  const nextIndex = stops.findIndex((stop) => stop.minutes >= value);
  if (nextIndex <= 0) {
    const stop = nextIndex === -1 ? stops[stops.length - 1] : stops[0];
    return {
      background: `hsl(${stop.hue} ${stop.saturation}% ${stop.lightness}%)`,
      border: `hsl(${stop.hue} ${stop.saturation}% ${Math.max(12, stop.lightness - 7)}%)`,
      text: contrastText(stop.hue, stop.saturation, stop.lightness),
    };
  }

  const previous = stops[nextIndex - 1];
  const next = stops[nextIndex];
  const progress = (value - previous.minutes) / (next.minutes - previous.minutes);
  const interpolate = (key: 'hue' | 'saturation' | 'lightness') => previous[key] + (next[key] - previous[key]) * progress;
  const hue = interpolate('hue');
  const saturation = interpolate('saturation');
  const lightness = interpolate('lightness');

  return {
    background: `hsl(${hue.toFixed(1)} ${saturation.toFixed(1)}% ${lightness.toFixed(1)}%)`,
    border: `hsl(${hue.toFixed(1)} ${saturation.toFixed(1)}% ${Math.max(12, lightness - 7).toFixed(1)}%)`,
    text: contrastText(hue, saturation, lightness),
  };
}

export function getSleepRating(minutes: number): string {
  if (minutes < 300) return 'Критически мало сна';
  if (minutes < 360) return 'Очень мало сна';
  if (minutes < 420) return 'Недостаточно сна';
  if (minutes < 480) return 'Ближе к норме';
  if (minutes < 540) return 'Хороший сон';
  if (minutes < 600) return 'Отличный сон';
  return 'Продолжительный сон';
}

export const SLEEP_COLOR_SCALE = `linear-gradient(90deg, ${stops
  .map((stop) => `${getSleepColor(stop.minutes).background} ${((stop.minutes / MAX_SLEEP_MINUTES) * 100).toFixed(2)}%`)
  .join(', ')})`;
