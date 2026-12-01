import type { SleepCategory, SleepEntry, SleepQuality } from '../types';

export const DAY_MS = 86_400_000;

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1, 12);
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function getCalendarDays(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1, 12);
  const mondayOffset = (first.getDay() + 6) % 7;
  const start = addDays(first, -mondayOffset);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function getLastDays(count: number, end = new Date()): Date[] {
  return Array.from({ length: count }, (_, index) => addDays(end, index - count + 1));
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatMonth(date: Date): string {
  return capitalize(new Intl.DateTimeFormat('ru-RU', {
    month: 'long',
    year: 'numeric',
  }).format(date));
}

export function formatFullDate(date: Date): string {
  return capitalize(new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date));
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
  }).format(date).replace('.', '');
}

export function formatDuration(minutes: number, withSpace = false): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const separator = withSpace ? ' ' : '';
  if (!rest) return `${hours}${separator}ч`;
  return `${hours}${separator}ч ${rest}${separator}м`;
}

export function formatDurationLong(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${hours} ч ${String(rest).padStart(2, '0')} мин`;
}

export function average(values: number[]): number {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function getSleepCategory(minutes: number): SleepCategory {
  if (minutes < 7 * 60) return 'low';
  if (minutes < 8 * 60) return 'seven';
  if (minutes < 9 * 60) return 'eight';
  return 'nine';
}

export const categoryLabels: Record<SleepCategory, string> = {
  low: '6 ч и меньше',
  seven: '7 часов',
  eight: '8 часов',
  nine: '9+ часов',
};

export const qualityLabels: Record<SleepQuality, string> = {
  poor: 'Плохо',
  okay: 'Нормально',
  good: 'Хорошо',
  great: 'Отлично',
};

export const qualityScores: Record<SleepQuality, number> = {
  poor: 1,
  okay: 2,
  good: 3,
  great: 4,
};

export function getMonthEntries(entries: Record<string, SleepEntry>, month: Date): SleepEntry[] {
  return Object.values(entries).filter((entry) => {
    const date = fromDateKey(entry.date);
    return isSameMonth(date, month);
  });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Доброе утро';
  if (hour >= 12 && hour < 18) return 'Добрый день';
  return 'Добрый вечер';
}
