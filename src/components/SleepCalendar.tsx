import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { SleepEntries } from '../types';
import {
  categoryLabels,
  formatDuration,
  formatFullDate,
  formatMonth,
  getCalendarDays,
  getSleepCategory,
  isSameMonth,
  toDateKey,
} from '../utils/date';

interface SleepCalendarProps {
  entries: SleepEntries;
  month: Date;
  selectedDate: string;
  onMonthChange: (month: Date) => void;
  onSelectDate: (date: string) => void;
}

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function SleepCalendar({
  entries,
  month,
  selectedDate,
  onMonthChange,
  onSelectDate,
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
          const classNames = [
            'day-cell',
            `sleep-${category}`,
            isOutside ? 'outside-month' : '',
            key === todayKey ? 'is-today' : '',
            key === selectedDate ? 'is-selected' : '',
          ].filter(Boolean).join(' ');

          return (
            <button
              key={key}
              type="button"
              className={classNames}
              onClick={() => selectDay(date)}
              disabled={isFuture}
              aria-pressed={key === selectedDate}
              aria-label={`${formatFullDate(date)}${entry ? `, сон ${formatDuration(entry.minutes, true)}` : ', нет записи'}`}
            >
              <span className="day-number">
                {date.getDate()}
                {key === todayKey && <span className="today-dot" aria-label="Сегодня" />}
              </span>
              {entry ? (
                <span className="sleep-value">{formatDuration(entry.minutes)}</span>
              ) : !isFuture ? (
                <span className="day-add"><Plus size={13} /><span>Добавить</span></span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="calendar-footer">
        <div className="sleep-legend" aria-label="Обозначения длительности сна">
          {(Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>).map((category) => (
            <span key={category} className="legend-item">
              <span className={`legend-dot legend-${category}`} />
              {categoryLabels[category]}
            </span>
          ))}
        </div>
        <span className="calendar-hint">Выберите день, чтобы увидеть детали</span>
      </div>
    </section>
  );
}
