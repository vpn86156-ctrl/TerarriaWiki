import type { CSSProperties } from 'react';
import {
  BedDouble,
  Clock3,
  Minus,
  MoonStar,
  NotebookPen,
  Pencil,
  Plus,
  Sunrise,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { SleepEntries } from '../types';
import { QualityIndicator } from './QualityIndicator';
import { getSleepColor } from '../utils/sleepColor';
import {
  addDays,
  formatDuration,
  formatFullDate,
  formatShortDate,
  fromDateKey,
  qualityLabels,
  qualityScores,
  toDateKey,
} from '../utils/date';

interface DayInsightsProps {
  date: string;
  entries: SleepEntries;
  goal: number;
  onEdit: () => void;
}

export function DayInsights({ date, entries, goal, onEdit }: DayInsightsProps) {
  const entry = entries[date];
  const previousDate = addDays(fromDateKey(date), -1);
  const previousEntry = entries[toDateKey(previousDate)];

  if (!entry) {
    return (
      <section className="card day-insights" aria-label="Подробная информация о выбранном дне">
        <div className="insights-heading">
          <div>
            <span className="section-eyebrow">Подробный разбор ночи</span>
            <h2>{formatFullDate(fromDateKey(date))}</h2>
          </div>
        </div>
        <div className="insights-empty">
          <span className="insights-empty-icon"><MoonStar size={29} strokeWidth={1.5} /></span>
          <div>
            <h3>Для этой ночи пока нет записи</h3>
            <p>Добавьте время сна, самочувствие и заметку — здесь появится подробный разбор.</p>
          </div>
          <button className="primary-button" type="button" onClick={onEdit}><Plus size={17} /> Добавить сон</button>
        </div>
      </section>
    );
  }

  const sleepColor = getSleepColor(entry.minutes);
  const goalPercentage = goal > 0 ? Math.round((entry.minutes / goal) * 100) : 0;
  const goalProgress = Math.max(0, Math.min(100, goalPercentage));
  const qualityScore = qualityScores[entry.quality];
  const qualityPercentage = qualityScore * 25;
  const difference = previousEntry ? entry.minutes - previousEntry.minutes : 0;
  const differencePercentage = previousEntry
    ? previousEntry.minutes > 0
      ? Math.sign(difference) * Math.round(Math.abs((difference / previousEntry.minutes) * 100))
      : entry.minutes === 0 ? 0 : null
    : null;
  const comparisonProgress = previousEntry
    ? Math.max(0, Math.min(100, Math.round((entry.minutes / Math.max(1, previousEntry.minutes)) * 100)))
    : 0;
  const comparisonMaximum = Math.max(1, entry.minutes, previousEntry?.minutes ?? 0);
  const ComparisonIcon = previousEntry && difference > 0 ? TrendingUp : previousEntry && difference < 0 ? TrendingDown : Minus;
  const comparisonColor = !previousEntry || difference === 0 ? '#8b80ba' : difference > 0 ? '#31976a' : '#c75b6d';
  const comparisonTitle = !previousEntry
    ? 'Нет данных для сравнения'
    : difference > 0 ? 'Вы спали дольше' : difference < 0 ? 'Вы спали меньше' : 'Длительность совпала';
  const comparisonText = previousEntry
    ? difference === 0
      ? `Столько же сна, как ${formatShortDate(previousDate)}.`
      : `${formatDuration(Math.abs(difference), true)} ${difference > 0 ? 'больше' : 'меньше'}, чем ${formatShortDate(previousDate)}.`
    : `За ${formatShortDate(previousDate)} нет записи, поэтому сравнить ночи пока нельзя.`;
  const percentageLabel = differencePercentage === null
    ? '—'
    : `${differencePercentage > 0 ? '+' : ''}${differencePercentage}%`;

  return (
    <section
      className="card day-insights"
      aria-label="Подробная информация о выбранном дне"
      style={{
        '--insight-color': sleepColor.background,
        '--insight-progress': `${goalProgress}%`,
      } as CSSProperties}
    >
      <div className="insights-heading">
        <div>
          <span className="section-eyebrow">Подробный разбор ночи</span>
          <h2>{formatFullDate(fromDateKey(date))}</h2>
        </div>
        <div className="insights-heading-actions">
          <QualityIndicator quality={entry.quality} showLabel size={16} className="quality-badge details-quality" />
          <button className="secondary-button" type="button" onClick={onEdit}><Pencil size={16} /> Изменить запись</button>
        </div>
      </div>

      <div className="insights-dashboard">
        <div className="insights-goal-panel">
          <div
            className="insights-ring"
            role="img"
            aria-label={`${goalPercentage}% от цели сна`}
          >
            <div className="insights-ring-inner">
              <Target size={19} />
              <strong>{goalPercentage}%</strong>
              <span>от цели</span>
            </div>
          </div>
          <div className="insights-goal-copy">
            <span>Общая длительность</span>
            <strong>{formatDuration(entry.minutes, true)}</strong>
            <small>Цель — {formatDuration(goal, true)}</small>
          </div>
        </div>

        <div className="insights-main-panel">
          <div className="insights-time-grid">
            <div className="insights-time-item">
              <span className="insights-time-icon bedtime"><BedDouble size={18} /></span>
              <div><span>Отбой</span><strong>{entry.bedTime}</strong></div>
            </div>
            <div className="insights-time-item">
              <span className="insights-time-icon waketime"><Sunrise size={18} /></span>
              <div><span>Подъём</span><strong>{entry.wakeTime}</strong></div>
            </div>
            <div className="insights-time-item">
              <span className="insights-time-icon duration"><Clock3 size={18} /></span>
              <div><span>Сон</span><strong>{formatDuration(entry.minutes)}</strong></div>
            </div>
          </div>

          <div className="insights-progress-list">
            <div className="insights-progress-item">
              <div><span>Выполнение цели</span><strong>{goalPercentage}%</strong></div>
              <div className="insights-progress-track" role="progressbar" aria-label="Выполнение цели сна" aria-valuemin={0} aria-valuemax={100} aria-valuenow={goalProgress}>
                <span className="insights-goal-fill" style={{ width: `${goalProgress}%` }} />
              </div>
            </div>
            <div className="insights-progress-item">
              <div><span>Самочувствие</span><strong>{qualityLabels[entry.quality]} · {qualityScore}/4</strong></div>
              <div className="insights-progress-track" role="progressbar" aria-label="Оценка самочувствия" aria-valuemin={0} aria-valuemax={100} aria-valuenow={qualityPercentage}>
                <span className={`insights-quality-fill quality-fill-${entry.quality}`} style={{ width: `${qualityPercentage}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className={`insights-comparison ${difference < 0 && previousEntry ? 'is-less' : difference > 0 && previousEntry ? 'is-more' : ''}`}>
          <div className="insights-comparison-heading">
            <span className="insights-comparison-icon" style={{ color: comparisonColor }}><ComparisonIcon size={18} /></span>
            <div><strong>К предыдущему дню</strong><span>{formatShortDate(previousDate)}</span></div>
          </div>
          <div className="insights-comparison-summary">
            <div
              className="insights-ring comparison-ring"
              role="img"
              aria-label={differencePercentage === null ? 'Процент изменения недоступен' : `Изменение длительности: ${percentageLabel}`}
              style={{
                '--insight-color': comparisonColor,
                '--insight-progress': `${comparisonProgress}%`,
              } as CSSProperties}
            >
              <div className="insights-ring-inner">
                <strong>{percentageLabel}</strong>
                <span>изменение</span>
              </div>
            </div>
            <div className="insights-comparison-copy">
              <strong>{comparisonTitle}</strong>
              <p>{comparisonText}</p>
            </div>
          </div>
          <div className="comparison-bars">
            <div className="comparison-bar-row">
              <div><span>Эта ночь</span><strong>{formatDuration(entry.minutes)}</strong></div>
              <div className="comparison-track"><span style={{ width: `${(entry.minutes / comparisonMaximum) * 100}%`, background: sleepColor.background }} /></div>
            </div>
            <div className="comparison-bar-row previous">
              <div><span>Прошлая ночь</span><strong>{previousEntry ? formatDuration(previousEntry.minutes) : '—'}</strong></div>
              <div className="comparison-track"><span style={{ width: `${((previousEntry?.minutes ?? 0) / comparisonMaximum) * 100}%` }} /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="insights-note">
        <span className="insights-note-icon"><NotebookPen size={19} /></span>
        <div><span>Заметка к этой ночи</span><p>{entry.note || 'Вы не оставили заметку для этой ночи.'}</p></div>
      </div>
    </section>
  );
}
