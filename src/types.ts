export type SleepQuality = 'poor' | 'okay' | 'good' | 'great';

export interface SleepEntry {
  date: string;
  minutes: number;
  bedTime: string;
  wakeTime: string;
  quality: SleepQuality;
  note: string;
}

export type SleepEntries = Record<string, SleepEntry>;
export type AppView = 'overview' | 'calendar' | 'analytics' | 'achievements' | 'settings';
export type SleepCategory = 'low' | 'seven' | 'eight' | 'nine';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface SleepSettings {
  targetBedTime: string;
  targetWakeTime: string;
  theme: ThemePreference;
  reduceMotion: boolean;
}

export interface ModalState {
  date: string;
  isOpen: boolean;
}
