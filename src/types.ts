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
export type AppView = 'overview' | 'calendar' | 'analytics';
export type SleepCategory = 'low' | 'seven' | 'eight' | 'nine';

export interface ModalState {
  date: string;
  isOpen: boolean;
}
