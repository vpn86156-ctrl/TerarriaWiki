import type { CSSProperties } from 'react';
import { ArrowUpRight, MoonStar } from 'lucide-react';
import type { SleepEntries } from '../types';
import { formatDuration, getLastDays, getSleepCategory, toDateKey } from '../utils/date';
import { getSleepColor } from '../utils/sleepColor';

interface WeeklyChartProps {
  entries: SleepEntries;
  goal: number;
  onOpenAnalytics: () => void;
}

export function WeeklyChart({ entries, goal, onOpenAnalytics }: WeeklyChartProps) {
  const days = getLastDays(7);
  const maximum = Math.max(600, goal + 60, ...days.map((day) => entries[toDateKey(day)]?.minutes ?? 0));
  const todayKey = toDateKey(new Date());

  return (
    <section className="card weekly-card">
      <div className="weekly-header">
        <div><span className="section-eyebrow">Динамика</span><h2>Последние 7 ночей</h2></div>
        <button className="icon-button subtle" type="button" onClick={onOpenAnalytics} aria-label="Открыть подробную статистику"><ArrowUpRight size={18} /></button>
      </div>
      <div className="weekly-chart" style={{ '--goal-position': `${(goal / maximum) * 128}px` } as CSSProperties}>
        <div className="goal-line"><span>Цель</span></div>
        {days.map((day) => {
          const key = toDateKey(day);
          const entry = entries[key];
          const color = entry ? getSleepColor(entry.minutes) : null;
          const height = entry ? Math.max(8, (entry.minutes / maximum) * 100) : 2;
          const weekday = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' }).format(day).replace('.', '');
          return (
            <div className={`week-bar-column ${key === todayKey ? 'current' : ''}`} key={key}>
              <div className="week-bar-track">
                {entry ? (
                  <div
                    className={`week-bar bar-${getSleepCategory(entry.minutes)}`}
                    style={{
                      height: `${height}%`,
                      '--bar-color': color?.background,
                      '--bar-text': color?.text,
                    } as CSSProperties}
                    title={`${formatDuration(entry.minutes, true)}`}
                  ><span>{Math.floor(entry.minutes / 60)}</span></div>
                ) : <div className="week-bar bar-empty" style={{ height: `${height}%` }}><MoonStar size={10} /></div>}
              </div>
              <span className="week-day-label">{weekday}</span>
            </div>
          );
        })}
      </div>
      <div className="weekly-footer"><span><i className="goal-legend-line" /> Ваша цель — {formatDuration(goal, true)}</span><span>7 дней</span></div>
    </section>
  );
}
