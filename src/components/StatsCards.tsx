import { Clock3, MoonStar, Sparkles, Target } from 'lucide-react';
import type { SleepEntries } from '../types';
import {
  addMonths,
  average,
  formatDuration,
  formatShortDate,
  fromDateKey,
  getMonthEntries,
  qualityScores,
} from '../utils/date';

interface StatsCardsProps {
  entries: SleepEntries;
  month: Date;
  goal: number;
}

export function StatsCards({ entries, month, goal }: StatsCardsProps) {
  const current = getMonthEntries(entries, month);
  const previous = getMonthEntries(entries, addMonths(month, -1));
  const averageSleep = average(current.map((entry) => entry.minutes));
  const previousAverage = average(previous.map((entry) => entry.minutes));
  const difference = averageSleep - previousAverage;
  const goalNights = current.filter((entry) => entry.minutes >= goal).length;
  const goalPercentage = current.length ? Math.round((goalNights / current.length) * 100) : 0;
  const best = current.reduce<SleepEntries[string] | undefined>((result, entry) => {
    return !result || entry.minutes > result.minutes ? entry : result;
  }, undefined);
  const averageQuality = average(current.map((entry) => qualityScores[entry.quality] * 10)) / 10;

  return (
    <div className="stats-grid">
      <article className="stat-card card">
        <div className="stat-card-top"><span className="stat-icon lavender"><Clock3 size={20} /></span><span className="stat-label">Средний сон</span></div>
        <div className="stat-value">{averageSleep ? formatDuration(averageSleep) : '—'}</div>
        <div className="stat-caption">
          {previousAverage && averageSleep ? (
            <><span className={difference >= 0 ? 'trend-positive' : 'trend-negative'}>{difference >= 0 ? '+' : '−'}{formatDuration(Math.abs(difference))}</span> к прошлому месяцу</>
          ) : 'За выбранный месяц'}
        </div>
      </article>

      <article className="stat-card card">
        <div className="stat-card-top"><span className="stat-icon mint"><Target size={20} /></span><span className="stat-label">Цель достигнута</span></div>
        <div className="stat-value">{goalNights}<span className="stat-unit"> ночей</span></div>
        <div className="stat-caption">{goalPercentage}% ночей — {formatDuration(goal, true)} и дольше</div>
      </article>

      <article className="stat-card card">
        <div className="stat-card-top"><span className="stat-icon peach"><Sparkles size={20} /></span><span className="stat-label">Лучшая ночь</span></div>
        <div className="stat-value">{best ? formatDuration(best.minutes) : '—'}</div>
        <div className="stat-caption">{best ? formatShortDate(fromDateKey(best.date)) : 'Появится после первой записи'}</div>
      </article>

      <article className="stat-card card">
        <div className="stat-card-top"><span className="stat-icon blue"><MoonStar size={20} /></span><span className="stat-label">Качество сна</span></div>
        <div className="stat-value">{current.length ? averageQuality.toFixed(1).replace('.', ',') : '—'}<span className="stat-unit"> / 4</span></div>
        <div className="stat-caption">Средняя оценка самочувствия</div>
      </article>
    </div>
  );
}
