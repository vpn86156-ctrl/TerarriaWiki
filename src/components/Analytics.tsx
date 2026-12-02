import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { BedDouble, CalendarCheck2, Clock3, Flame, Lightbulb, MoonStar, Plus, Sunrise, Target } from 'lucide-react';
import type { SleepCategory, SleepEntries, SleepEntry } from '../types';
import {
  addDays,
  average,
  categoryLabels,
  formatDuration,
  formatShortDate,
  getLastDays,
  getSleepCategory,
  qualityLabels,
  toDateKey,
} from '../utils/date';
import { getSleepColor, MAX_SLEEP_MINUTES } from '../utils/sleepColor';

interface AnalyticsProps {
  entries: SleepEntries;
  goal: number;
  onAdd: () => void;
}

type Range = 7 | 30 | 90;
const ranges: Range[] = [7, 30, 90];
const categories: SleepCategory[] = ['low', 'seven', 'eight', 'nine'];
const CHART_TOP = 24;
const CHART_HEIGHT = 178;
const CHART_BOTTOM = CHART_TOP + CHART_HEIGHT;
const chartTicks = [0, 240, 480, 720, 960, 1200, MAX_SLEEP_MINUTES];

function chartY(minutes: number): number {
  const value = Math.max(0, Math.min(MAX_SLEEP_MINUTES, minutes));
  return CHART_TOP + ((MAX_SLEEP_MINUTES - value) / MAX_SLEEP_MINUTES) * CHART_HEIGHT;
}

function averageTime(entries: SleepEntry[], field: 'bedTime' | 'wakeTime'): string {
  if (!entries.length) return '—';
  const values = entries.map((entry) => {
    const [hours, minutes] = entry[field].split(':').map(Number);
    let result = hours * 60 + minutes;
    if (field === 'bedTime' && result < 720) result += 1440;
    return result;
  });
  const result = average(values) % 1440;
  return `${String(Math.floor(result / 60)).padStart(2, '0')}:${String(result % 60).padStart(2, '0')}`;
}

export function Analytics({ entries, goal, onAdd }: AnalyticsProps) {
  const [range, setRange] = useState<Range>(30);
  const days = useMemo(() => getLastDays(range), [range]);
  const data = days.map((date) => ({ date, key: toDateKey(date), entry: entries[toDateKey(date)] }));
  const recorded = data.filter((item) => item.entry);
  const values = recorded.map((item) => item.entry!.minutes);
  const averageSleep = average(values);
  const inGoal = recorded.filter((item) => item.entry!.minutes >= goal).length;
  const goalPercentage = recorded.length ? Math.round((inGoal / recorded.length) * 100) : 0;
  const best = values.length ? Math.max(...values) : 0;
  let currentStreak = 0;
  let longestStreak = 0;
  let previousDate: Date | undefined;
  recorded.forEach((item) => {
    currentStreak = previousDate && toDateKey(addDays(previousDate, 1)) === item.key ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
    previousDate = item.date;
  });

  const chartPoints = recorded.map((item) => {
    const index = data.findIndex((point) => point.key === item.key);
    const x = 32 + (index / Math.max(1, range - 1)) * 836;
    const y = chartY(item.entry!.minutes);
    return { ...item, x, y };
  });
  const linePath = chartPoints.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
  const areaPath = chartPoints.length > 1
    ? `${linePath} L ${chartPoints[chartPoints.length - 1].x} ${CHART_BOTTOM} L ${chartPoints[0].x} ${CHART_BOTTOM} Z`
    : '';
  const goalY = chartY(goal);
  const tickIndexes = Array.from(new Set(Array.from({ length: 6 }, (_, index) => Math.round((index * (range - 1)) / 5))));

  const weekend = recorded.filter((item) => item.date.getDay() === 0 || item.date.getDay() === 6);
  const weekdays = recorded.filter((item) => item.date.getDay() !== 0 && item.date.getDay() !== 6);
  const weekendAverage = average(weekend.map((item) => item.entry!.minutes));
  const weekdayAverage = average(weekdays.map((item) => item.entry!.minutes));
  const weekendDifference = weekendAverage - weekdayAverage;
  const favoriteQuality = recorded.length
    ? recorded.reduce((result, item) => {
      const quality = item.entry!.quality;
      result[quality] = (result[quality] ?? 0) + 1;
      return result;
    }, {} as Record<string, number>)
    : {};
  const topQuality = Object.entries(favoriteQuality).sort((a, b) => b[1] - a[1])[0]?.[0] as SleepEntry['quality'] | undefined;
  const weekdayOrder = [1, 2, 3, 4, 5, 6, 0];
  const weekdayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const weekdayStats = weekdayOrder.map((day, index) => {
    const nights = recorded.filter((item) => item.date.getDay() === day);
    return { label: weekdayNames[index], value: average(nights.map((item) => item.entry!.minutes)), count: nights.length, weekend: day === 0 || day === 6 };
  });
  const weekdayMaximum = Math.max(goal, ...weekdayStats.map((item) => item.value));
  const bestWeekday = weekdayStats.reduce((result, item) => item.value > result.value ? item : result, weekdayStats[0]);

  return (
    <div className="analytics-view">
      <div className="analytics-toolbar">
        <div className="range-switch" aria-label="Период статистики">
          {ranges.map((value) => (
            <button key={value} type="button" className={range === value ? 'active' : ''} onClick={() => setRange(value)}>{value} дней</button>
          ))}
        </div>
        <span className="analytics-period"><CalendarCheck2 size={16} /> {formatShortDate(days[0])} — {formatShortDate(days[days.length - 1])}</span>
      </div>

      <div className="analytics-summary">
        <article className="card analytics-stat"><span className="stat-icon lavender"><Clock3 size={20} /></span><div><span>Средняя длительность</span><strong>{averageSleep ? formatDuration(averageSleep) : '—'}</strong></div></article>
        <article className="card analytics-stat"><span className="stat-icon mint"><Target size={20} /></span><div><span>Ночей в цели</span><strong>{goalPercentage}%</strong></div></article>
        <article className="card analytics-stat"><span className="stat-icon peach"><MoonStar size={20} /></span><div><span>Самая долгая ночь</span><strong>{best ? formatDuration(best) : '—'}</strong></div></article>
        <article className="card analytics-stat"><span className="stat-icon streak"><Flame size={20} /></span><div><span>Лучшая серия записей</span><strong>{longestStreak}<small> ночей</small></strong></div></article>
      </div>

      <section className="card analytics-chart-card">
        <div className="analytics-card-header">
          <div><span className="section-eyebrow">Динамика за {range} дней</span><h2>Длительность сна</h2></div>
          <span className="chart-average">В среднем <strong>{averageSleep ? formatDuration(averageSleep) : '—'}</strong></span>
        </div>
        {chartPoints.length ? (
          <div className="line-chart-wrap">
            <svg className="line-chart" viewBox="0 0 900 268" role="img" aria-label={`График длительности сна за ${range} дней, шкала от 0 до 24 часов`}>
              <defs>
                <linearGradient id="sleepArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8172df" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#8172df" stopOpacity="0" />
                </linearGradient>
              </defs>
              {chartTicks.map((value) => {
                const y = chartY(value);
                return <g key={value}><line x1="32" x2="868" y1={y} y2={y} className="chart-grid-line" /><text x="876" y={y + 4} className="chart-axis-value">{value / 60}ч</text></g>;
              })}
              <line x1="32" x2="868" y1={goalY} y2={goalY} className="chart-goal-line" />
              <text x="38" y={goalY - 8} className="chart-goal-label">Цель {formatDuration(goal)}</text>
              {areaPath && <path d={areaPath} fill="url(#sleepArea)" />}
              <path d={linePath} className="chart-line" />
              {chartPoints.map((point) => (
                <circle
                  key={point.key}
                  cx={point.x}
                  cy={point.y}
                  r={range === 7 ? 5 : range === 30 ? 3.5 : 2.5}
                  className="chart-point"
                  style={{ '--point-color': getSleepColor(point.entry!.minutes).background } as CSSProperties}
                >
                  <title>{formatShortDate(point.date)} — {formatDuration(point.entry!.minutes, true)}</title>
                </circle>
              ))}
              {tickIndexes.map((index) => {
                const x = 32 + (index / Math.max(1, range - 1)) * 836;
                return <text key={index} x={x} y="244" textAnchor={index === 0 ? 'start' : index === range - 1 ? 'end' : 'middle'} className="chart-date-label">{formatShortDate(days[index])}</text>;
              })}
            </svg>
          </div>
        ) : (
          <div className="empty-chart"><MoonStar size={32} /><p>За этот период пока нет записей</p><button className="primary-button" type="button" onClick={onAdd}><Plus size={16} /> Добавить сон</button></div>
        )}
      </section>

      <div className="analytics-bottom-grid">
        <section className="card distribution-card">
          <div className="analytics-card-header"><div><span className="section-eyebrow">Структура</span><h2>Ваши ночи по часам</h2></div></div>
          <div className="distribution-list">
            {categories.map((category) => {
              const count = recorded.filter((item) => getSleepCategory(item.entry!.minutes) === category).length;
              const percent = recorded.length ? Math.round((count / recorded.length) * 100) : 0;
              return (
                <div className="distribution-row" key={category}>
                  <div className="distribution-label"><span><i className={`legend-dot legend-${category}`} />{categoryLabels[category]}</span><strong>{count} <small>ночей</small></strong></div>
                  <div className="distribution-track"><span
                    className={`distribution-fill fill-${category}`}
                    style={{
                      width: `${percent}%`,
                      background: getSleepColor({ low: 330, seven: 435, eight: 495, nine: 570 }[category]).background,
                    }}
                  /></div>
                  <span className="distribution-percent">{percent}%</span>
                </div>
              );
            })}
          </div>
          <p className="analytics-footnote">Дни без записей не участвуют в расчётах.</p>
        </section>

        <section className="card rhythm-card">
          <div className="analytics-card-header"><div><span className="section-eyebrow">Ваш режим</span><h2>Ритм и самочувствие</h2></div></div>
          <div className="rhythm-times">
            <div><span className="schedule-icon bedtime"><BedDouble size={19} /></span><p>Средний отбой<strong>{averageTime(recorded.map((item) => item.entry!), 'bedTime')}</strong></p></div>
            <div><span className="schedule-icon waketime"><Sunrise size={19} /></span><p>Средний подъём<strong>{averageTime(recorded.map((item) => item.entry!), 'wakeTime')}</strong></p></div>
          </div>
          <div className="insight-box">
            <span><Lightbulb size={19} /></span>
            <div>
              <strong>{weekendDifference > 15 ? 'В выходные вы спите дольше' : weekendDifference < -15 ? 'Будни — ваше сильное место' : 'Ваш режим довольно стабилен'}</strong>
              <p>{weekendAverage && weekdayAverage ? `Разница между буднями и выходными — ${formatDuration(Math.abs(weekendDifference), true)}.` : 'Добавьте больше записей, чтобы получить персональный совет.'}{topQuality ? ` Чаще всего самочувствие — «${qualityLabels[topQuality].toLowerCase()}».` : ''}</p>
            </div>
          </div>
        </section>
      </div>

      <section className="card weekday-card">
        <div className="analytics-card-header">
          <div><span className="section-eyebrow">Сравнение дней</span><h2>Средний сон по дням недели</h2></div>
          <span className="best-weekday">Лучше всего: <strong>{bestWeekday.label} · {bestWeekday.value ? formatDuration(bestWeekday.value) : '—'}</strong></span>
        </div>
        <div className="weekday-bars">
          {weekdayStats.map((item) => (
            <div className={`weekday-bar-item ${item.weekend ? 'weekend' : ''}`} key={item.label}>
              <span className="weekday-bar-value">{item.value ? formatDuration(item.value) : '—'}</span>
              <div className="weekday-bar-track">
                <span
                  className="weekday-bar-fill"
                  style={{
                    height: `${item.value ? Math.max(4, (item.value / weekdayMaximum) * 100) : 0}%`,
                    background: item.value ? getSleepColor(item.value).background : undefined,
                  }}
                  title={`${item.label}: ${item.count} записей`}
                />
              </div>
              <span className="weekday-bar-label">{item.label}</span>
              <small>{item.count} записей</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
