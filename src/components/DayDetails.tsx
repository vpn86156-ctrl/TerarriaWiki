import type { CSSProperties } from 'react';
import { BedDouble, MoonStar, Pencil, Plus, Sunrise } from 'lucide-react';
import type { SleepEntry } from '../types';
import { QualityIndicator } from './QualityIndicator';
import { getSleepColor } from '../utils/sleepColor';
import {
  formatDuration,
  formatFullDate,
  fromDateKey,
} from '../utils/date';

interface DayDetailsProps {
  date: string;
  entry?: SleepEntry;
  goal: number;
  onAdd: () => void;
}

export function DayDetails({ date, entry, goal, onAdd }: DayDetailsProps) {
  const percentage = entry ? Math.round((entry.minutes / goal) * 100) : 0;
  const ringProgress = Math.min(100, percentage);
  const sleepColor = entry ? getSleepColor(entry.minutes) : null;

  return (
    <section className="card day-details" aria-label="Детали выбранной ночи">
      <div className="details-heading">
        <div>
          <span className="section-eyebrow">Выбранный день</span>
          <h2>{formatFullDate(fromDateKey(date))}</h2>
        </div>
        {entry && <QualityIndicator quality={entry.quality} showLabel size={15} className="quality-badge details-quality" />}
      </div>

      {entry ? (
        <>
          <div className="sleep-score-wrap">
            <div
              className="sleep-score-ring"
              style={{
                '--score-progress': `${ringProgress * 3.6}deg`,
                '--sleep-accent': sleepColor?.background ?? '#7d6bd5',
              } as CSSProperties}
            >
              <div className="sleep-score-inner">
                <MoonStar size={19} />
                <strong>{formatDuration(entry.minutes)}</strong>
                <span>{percentage}% от цели</span>
              </div>
            </div>
          </div>

          <div className="schedule-row">
            <div className="schedule-item">
              <span className="schedule-icon bedtime"><BedDouble size={18} /></span>
              <div><span>Отбой</span><strong>{entry.bedTime}</strong></div>
            </div>
            <div className="schedule-divider" />
            <div className="schedule-item">
              <span className="schedule-icon waketime"><Sunrise size={18} /></span>
              <div><span>Подъём</span><strong>{entry.wakeTime}</strong></div>
            </div>
          </div>

          <div className="night-note">
            <span>Заметка</span>
            <p>{entry.note || 'В эту ночь осталось только время сна — без заметок.'}</p>
          </div>

          <button className="secondary-button details-edit" type="button" onClick={onAdd}>
            <Pencil size={16} /> Редактировать запись
          </button>
        </>
      ) : (
        <div className="empty-day">
          <div className="empty-moon"><MoonStar size={34} strokeWidth={1.5} /></div>
          <h3>Ночь без записи</h3>
          <p>Добавьте длительность и качество сна, чтобы увидеть свою динамику.</p>
          <button className="primary-button" type="button" onClick={onAdd}>
            <Plus size={17} /> Добавить сон
          </button>
        </div>
      )}
    </section>
  );
}
