import { BarChart3, CalendarDays, ChevronRight, LayoutDashboard, LockKeyhole, MoonStar, Settings2, Trophy } from 'lucide-react';
import type { AppView, SleepEntries } from '../types';
import { average, formatDuration, getLastDays, toDateKey } from '../utils/date';

interface SidebarProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  entries: SleepEntries;
  goal: number;
  onGoalClick: () => void;
}

const navigation: Array<{ id: AppView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Главная', icon: LayoutDashboard },
  { id: 'calendar', label: 'Календарь', icon: CalendarDays },
  { id: 'analytics', label: 'Статистика', icon: BarChart3 },
  { id: 'achievements', label: 'Достижения', icon: Trophy },
  { id: 'settings', label: 'Настройки', icon: Settings2 },
];

export function Sidebar({ activeView, onViewChange, entries, goal, onGoalClick }: SidebarProps) {
  const recentAverage = average(getLastDays(7).map((day) => entries[toDateKey(day)]?.minutes ?? 0).filter(Boolean));
  const progress = Math.min(100, Math.round((recentAverage / goal) * 100));

  return (
    <aside className="sidebar">
      <button className="brand" type="button" onClick={() => onViewChange('overview')} aria-label="Ночь — на главную">
        <span className="brand-mark"><MoonStar size={25} fill="currentColor" /></span>
        <span className="brand-copy"><strong>ночь<span>.</span></strong><small>дневник сна</small></span>
      </button>

      <nav className="sidebar-nav" aria-label="Основная навигация">
        <span className="nav-caption">Мой сон</span>
        {navigation.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className={`nav-item ${activeView === id ? 'active' : ''}`} onClick={() => onViewChange(id)}>
            <Icon size={20} strokeWidth={1.8} />
            <span>{label}</span>
            {activeView === id && <span className="active-nav-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-spacer" />

      <div className="goal-card">
        <div className="goal-card-orbit orbit-one" /><div className="goal-card-orbit orbit-two" />
        <span className="goal-card-icon"><MoonStar size={20} /></span>
        <span className="goal-overline">Среднее за 7 ночей</span>
        <strong>{recentAverage ? formatDuration(recentAverage) : '—'}</strong>
        <div className="goal-progress"><span style={{ width: `${progress}%` }} /></div>
        <span className="goal-description">Цель — {formatDuration(goal, true)} в сутки</span>
        <button type="button" onClick={onGoalClick}><Settings2 size={15} /> Настроить цель <ChevronRight size={14} /></button>
      </div>

      <div className="privacy-note"><LockKeyhole size={14} /><span>Данные только на этом устройстве</span></div>
    </aside>
  );
}
