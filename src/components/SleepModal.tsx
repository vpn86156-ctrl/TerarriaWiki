import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { BedDouble, Frown, Meh, Minus, MoonStar, Plus, Smile, Sparkles, Sunrise, Trash2, X } from 'lucide-react';
import type { SleepEntry, SleepQuality } from '../types';
import { getSleepColor, getSleepRating, MAX_SLEEP_MINUTES } from '../utils/sleepColor';
import {
  formatDurationLong,
  formatFullDate,
  fromDateKey,
  getSleepCategory,
  qualityLabels,
  toDateKey,
} from '../utils/date';

interface SleepModalProps {
  date: string;
  entry?: SleepEntry;
  defaultBedTime: string;
  defaultWakeTime: string;
  onClose: () => void;
  onSave: (entry: SleepEntry, originalDate: string) => void;
  onDelete: (date: string) => void;
}

const qualities: Array<{ value: SleepQuality; icon: typeof Smile }> = [
  { value: 'poor', icon: Frown },
  { value: 'okay', icon: Meh },
  { value: 'good', icon: Smile },
  { value: 'great', icon: Sparkles },
];

function timeInMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function wakeTimeFrom(bedTime: string, duration: number): string {
  const total = (timeInMinutes(bedTime) + duration) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function durationBetween(bedTime: string, wakeTime: string): number {
  return (timeInMinutes(wakeTime) - timeInMinutes(bedTime) + 1440) % 1440;
}

export function SleepModal({ date, entry, defaultBedTime, defaultWakeTime, onClose, onSave, onDelete }: SleepModalProps) {
  const [selectedDate, setSelectedDate] = useState(date);
  const [minutes, setMinutes] = useState(entry?.minutes ?? 480);
  const [bedTime, setBedTime] = useState(entry?.bedTime ?? defaultBedTime);
  const [wakeTime, setWakeTime] = useState(entry?.wakeTime ?? defaultWakeTime);
  const [quality, setQuality] = useState<SleepQuality>(entry?.quality ?? 'good');
  const [note, setNote] = useState(entry?.note ?? '');
  const today = toDateKey(new Date());
  const isFuture = selectedDate > today;
  const sleepColor = getSleepColor(minutes);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('modal-open');
    };
  }, [onClose]);

  const updateDuration = (value: number) => {
    const next = Math.max(0, Math.min(MAX_SLEEP_MINUTES, value));
    setMinutes(next);
    if (bedTime) setWakeTime(wakeTimeFrom(bedTime, next));
  };

  const adjustDuration = (amount: number) => {
    updateDuration(minutes + amount);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isFuture || !selectedDate) return;
    onSave({ date: selectedDate, minutes, bedTime, wakeTime, quality, note: note.trim() }, date);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal sleep-modal" role="dialog" aria-modal="true" aria-labelledby="sleep-modal-title">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <span className="modal-icon"><MoonStar size={22} /></span>
            <div>
              <h2 id="sleep-modal-title">{entry ? 'Запись сна' : 'Добавить сон'}</h2>
              <p>{selectedDate ? formatFullDate(fromDateKey(selectedDate)) : 'Выберите дату ночи'}</p>
            </div>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Закрыть"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <label className="field-label" htmlFor="sleep-date">Дата ночи</label>
            <input
              className="text-input date-input"
              id="sleep-date"
              type="date"
              value={selectedDate}
              max={today}
              onChange={(event) => setSelectedDate(event.target.value)}
              required
            />
            {isFuture && <p className="field-error">Записать сон для будущей ночи пока нельзя.</p>}

            <div
              className={`duration-picker duration-colored duration-${getSleepCategory(minutes)}`}
              style={{
                '--duration-color': sleepColor.background,
                '--duration-border': sleepColor.border,
                '--duration-text': sleepColor.text,
              } as CSSProperties}
            >
              <span className="field-label">Сколько вы спали?</span>
              <div className="duration-stepper">
                <button type="button" className="duration-button" onClick={() => adjustDuration(-15)} aria-label="Уменьшить на 15 минут"><Minus size={20} /></button>
                <div className="duration-display">
                  <strong>{formatDurationLong(minutes)}</strong>
                  <span>{getSleepRating(minutes)}</span>
                </div>
                <button type="button" className="duration-button" onClick={() => adjustDuration(15)} aria-label="Увеличить на 15 минут"><Plus size={20} /></button>
              </div>
              <input
                className="duration-range"
                type="range"
                min="0"
                max={MAX_SLEEP_MINUTES}
                step="5"
                value={minutes}
                onChange={(event) => updateDuration(Number(event.target.value))}
                style={{ '--range-progress': `${(minutes / MAX_SLEEP_MINUTES) * 100}%` } as CSSProperties}
                aria-label="Длительность сна в минутах"
              />
              <div className="range-labels"><span>0 ч</span><span>6 ч</span><span>12 ч</span><span>18 ч</span><span>24 ч</span></div>
            </div>

            <div className="time-fields">
              <label className="time-field">
                <span className="field-label"><BedDouble size={16} /> Время отбоя</span>
                <input
                  className="text-input"
                  type="time"
                  value={bedTime}
                  onChange={(event) => {
                    const nextBedTime = event.target.value;
                    setBedTime(nextBedTime);
                    if (nextBedTime && wakeTime) setMinutes(durationBetween(nextBedTime, wakeTime));
                  }}
                  required
                />
              </label>
              <label className="time-field">
                <span className="field-label"><Sunrise size={16} /> Подъём</span>
                <input
                  className="text-input"
                  type="time"
                  value={wakeTime}
                  onChange={(event) => {
                    const nextWakeTime = event.target.value;
                    setWakeTime(nextWakeTime);
                    if (bedTime && nextWakeTime) setMinutes(durationBetween(bedTime, nextWakeTime));
                  }}
                  required
                />
              </label>
            </div>

            <fieldset className="quality-fieldset">
              <legend className="field-label">Как вы себя чувствуете?</legend>
              <div className="quality-options">
                {qualities.map(({ value, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    className={`quality-option quality-option-${value} ${quality === value ? 'selected' : ''}`}
                    onClick={() => setQuality(value)}
                    aria-pressed={quality === value}
                  >
                    <Icon className="modal-quality-icon" size={22} />
                    <span>{qualityLabels[value]}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="note-field">
              <span className="field-label">Заметка <span className="optional-label">необязательно</span></span>
              <textarea
                className="text-input"
                value={note}
                maxLength={180}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Что повлияло на ваш сон?"
                rows={3}
              />
              <span className="character-count">{note.length}/180</span>
            </label>
          </div>

          <div className="modal-footer">
            <div>
              {entry && <button className="delete-button" type="button" onClick={() => onDelete(date)}><Trash2 size={16} /> Удалить</button>}
            </div>
            <div className="modal-actions">
              <button className="secondary-button" type="button" onClick={onClose}>Отмена</button>
              <button className="primary-button" type="submit" disabled={isFuture || !selectedDate}>Сохранить</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
