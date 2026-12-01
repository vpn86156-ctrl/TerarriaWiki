import type { SleepEntries, SleepEntry, SleepQuality } from './types';
import { addDays, toDateKey } from './utils/date';

const durations = [355, 385, 420, 445, 465, 480, 505, 525, 545, 570, 410, 390, 460, 495, 535, 555];
const notes = [
  'Тёплый душ и никакого телефона перед сном.',
  'Ночью было тихо, утром чувствую себя бодро.',
  'Долго не мог отключиться после рабочего дня.',
  'Прогулка перед сном помогла уснуть быстрее.',
  'Просыпался ночью, но быстро уснул снова.',
];

function toTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function qualityFor(minutes: number, index: number): SleepQuality {
  if (minutes < 390) return index % 2 ? 'poor' : 'okay';
  if (minutes < 450) return 'okay';
  if (minutes < 535) return index % 5 === 0 ? 'okay' : 'good';
  return index % 4 === 0 ? 'good' : 'great';
}

export function createDemoEntries(): SleepEntries {
  const result: SleepEntries = {};
  const today = new Date();

  for (let index = 0; index <= 120; index += 1) {
    const date = addDays(today, index - 120);
    const isToday = index === 120;
    if (!isToday && (index * 5 + 2) % 17 < 2) continue;

    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    let minutes = durations[(index * 7 + Math.floor(index / 4)) % durations.length];
    if (isWeekend) minutes = Math.min(600, minutes + 25);

    const bedMinutes = 1350 + ((index * 13) % 120);
    const entry: SleepEntry = {
      date: toDateKey(date),
      minutes,
      bedTime: toTime(bedMinutes),
      wakeTime: toTime(bedMinutes + minutes),
      quality: qualityFor(minutes, index),
      note: index % 19 === 0 ? notes[(index / 19) % notes.length | 0] : '',
    };

    if (isToday) {
      entry.note = 'Тёплый душ и никакого телефона перед сном.';
      entry.quality = 'good';
    }

    result[entry.date] = entry;
  }

  return result;
}
