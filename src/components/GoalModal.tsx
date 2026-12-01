import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { Target, X } from 'lucide-react';
import { formatDurationLong } from '../utils/date';

interface GoalModalProps {
  goal: number;
  onClose: () => void;
  onSave: (goal: number) => void;
}

export function GoalModal({ goal, onClose, onSave }: GoalModalProps) {
  const [value, setValue] = useState(goal);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKeyDown);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('modal-open');
    };
  }, [onClose]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(value);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal goal-modal" role="dialog" aria-modal="true" aria-labelledby="goal-modal-title">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <span className="modal-icon"><Target size={22} /></span>
            <div><h2 id="goal-modal-title">Ваша цель сна</h2><p>Сколько часов нужно именно вам?</p></div>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Закрыть"><X size={20} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="goal-value"><strong>{formatDurationLong(value)}</strong><span>каждую ночь</span></div>
            <input
              className="duration-range"
              type="range"
              min="360"
              max="600"
              step="30"
              value={value}
              onChange={(event) => setValue(Number(event.target.value))}
              style={{ '--range-progress': `${((value - 360) / 240) * 100}%` } as CSSProperties}
              aria-label="Цель сна"
            />
            <div className="range-labels"><span>6 ч</span><span>8 ч</span><span>10 ч</span></div>
            <p className="goal-tip">Взрослым обычно рекомендуют спать 7–9 часов. Ориентируйтесь на своё самочувствие.</p>
          </div>
          <div className="modal-footer goal-modal-footer">
            <button className="secondary-button" type="button" onClick={onClose}>Отмена</button>
            <button className="primary-button" type="submit">Сохранить цель</button>
          </div>
        </form>
      </div>
    </div>
  );
}
