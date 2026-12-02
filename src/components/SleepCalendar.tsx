import type { CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { SleepEntries } from '../types';
import { QualityIndicator } from './QualityIndicator';
import { SLEEP_COLOR_SCALE, getSleepColor } from '../utils/sleepColor';
import {
  formatDuration,
  formatFullDate,
  formatMonth,
  getCalendarDays,
  getSleepCategory,
  isSameMonth,
  qualityLabels,
  toDateKey,
} from '../utils/date';

interface SleepCalendarProps {
  entries: SleepEntries;
  month: Date;
  selectedDate: string;
  onMonthChange: (month: Date) => void;
  onSelectDate: (date: string) => void;
  onOpenDate?: (date: string) => void;
}

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function SleepCalendar({
  entries,
  month,
  selectedDate,
  onMonthChange,
  onSelectDate,
  onOpenDate,
}: SleepCalendarProps) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const days = getCalendarDays(month);

  const goToMonth = (amount: number) => {
    onMonthChange(new Date(month.getFullYear(), month.getMonth() + amount, 1, 12));
  };

  const selectDay = (date: Date) => {
    const key = toDateKey(date);
    if (key > todayKey) return;
    onSelectDate(key);
    if (!isSameMonth(date, month)) {
      onMonthChange(new Date(date.getFullYear(), date.getMonth(), 1, 12));
    }
    onOpenDate?.(key);
  };

  return (
    <section className="card calendar-card" aria-label="Календарь сна">
      <div className="calendar-header">
        <div>
          <span className="section-eyebrow">Ваш ритм</span>
          <h2>{formatMonth(month)}</h2>
        </div>
        <div className="calendar-controls">
          <button
            className="today-button"
            type="button"
            onClick={() => {
              onMonthChange(new Date(today.getFullYear(), today.getMonth(), 1, 12));
              onSelectDate(todayKey);
            }}
          >
            Сегодня
          </button>
          <div className="month-arrows">
            <button className="icon-button" type="button" onClick={() => goToMonth(-1)} aria-label="Предыдущий месяц">
              <ChevronLeft size={19} />
            </button>
            <button className="icon-button" type="button" onClick={() => goToMonth(1)} aria-label="Следующий месяц">
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      </div>

      <div className="weekday-row" aria-hidden="true">
        {weekdays.map((day) => <span key={day}>{day}</span>)}
      </div>

      <div className="calendar-grid">
        {days.map((date) => {
          const key = toDateKey(date);
          const entry = entries[key];
          const isOutside = !isSameMonth(date, month);
          const isFuture = key > todayKey;
          const category = entry ? getSleepCategory(entry.minutes) : 'empty';
          const color = entry ? getSleepColor(entry.minutes) : null;
          const classNames = [
            'day-cell',
            `sleep-${category}`,
            entry ? 'has-sleep' : '',
            isOutside ? 'outside-month' : '',
            key === todayKey ? 'is-today' : '',
            key === selectedDate ? 'is-selected' : '',
          ].filter(Boolean).join(' ');

          return (
            <button
              key={key}
              type="button"
              className={classNames}
              style={color ? {
                '--sleep-background': color.background,
                '--sleep-border': color.border,
                '--sleep-text': color.text,
              } as CSSProperties : undefined}
              onClick={() => selectDay(date)}
              disabled={isFuture}
              aria-pressed={key === selectedDate}
              aria-label={`${formatFullDate(date)}${entry ? `, сон ${formatDuration(entry.minutes, true)}, самочувствие ${qualityLabels[entry.quality]}` : ', нет записи'}. ${onOpenDate ? entry ? 'Нажмите, чтобы изменить' : 'Нажмите, чтобы добавить сон' : 'Нажмите, чтобы посмотреть подробности'}`}
            >
              <span className="day-number">
                {date.getDate()}
                {key === todayKey && <span className="today-dot" aria-label="Сегодня" />}
              </span>
              {entry && <QualityIndicator quality={entry.quality} size={13} />}
              {entry ? (
                <span className="sleep-value">{formatDuration(entry.minutes)}</span>
              ) : !isFuture ? (
                <span className="day-add">{onOpenDate && <Plus size={13} />}<span>{onOpenDate ? 'Добавить' : 'Детали'}</span></span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="calendar-footer">
        <div className="sleep-spectrum" aria-label="Непрерывная цветовая шкала длительности сна от 0 до 24 часов">
          <div className="spectrum-heading"><span>Меньше сна</span><span>Больше сна</span></div>
          <div className="spectrum-bar" style={{ background: SLEEP_COLOR_SCALE }} />
          <div className="spectrum-labels"><span>0 ч</span><span>6 ч</span><span>12 ч</span><span>18 ч</span><span>24 ч</span></div>
        </div>
        <span className="calendar-hint">{onOpenDate ? 'Нажмите на день, чтобы добавить или изменить сон' : 'Выберите день — подробный разбор появится ниже'}</span>
      </div>
    </section>
  );
}
