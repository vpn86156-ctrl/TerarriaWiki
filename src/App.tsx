import { useCallback, useEffect, useState } from 'react';
import { BarChart3, CalendarDays, CheckCircle2, LayoutDashboard, MoonStar, Plus, Settings2, Trophy } from 'lucide-react';
import { Achievements } from './components/Achievements';
import { Analytics } from './components/Analytics';
import { DayDetails } from './components/DayDetails';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SleepCalendar } from './components/SleepCalendar';
import { SleepModal } from './components/SleepModal';
import { StatsCards } from './components/StatsCards';
import { WeeklyChart } from './components/WeeklyChart';
import { createDemoEntries } from './data';
import { useButtonAnimations } from './hooks/useButtonAnimations';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { AppView, ModalState, SleepEntries, SleepEntry, SleepSettings } from './types';
import { formatFullDate, formatMonth, fromDateKey, getGreeting, toDateKey } from './utils/date';

const todayKey = toDateKey(new Date());
const currentMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1, 12);
const defaultSettings: SleepSettings = {
  targetBedTime: '23:00',
  targetWakeTime: '07:00',
  theme: 'light',
  reduceMotion: false,
};

const mobileNavigation: Array<{ id: AppView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Главная', icon: LayoutDashboard },
  { id: 'calendar', label: 'Календарь', icon: CalendarDays },
  { id: 'analytics', label: 'Статистика', icon: BarChart3 },
  { id: 'achievements', label: 'Награды', icon: Trophy },
  { id: 'settings', label: 'Настройки', icon: Settings2 },
];

export default function App() {
  const [entries, setEntries] = useLocalStorage<SleepEntries>('noch.sleep.entries.v1', createDemoEntries);
  const [goal, setGoal] = useLocalStorage<number>('noch.sleep.goal.v1', () => 480);
  const [settings, setSettings] = useLocalStorage<SleepSettings>('noch.sleep.settings.v1', () => defaultSettings);
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [month, setMonth] = useState(currentMonth);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [sleepModal, setSleepModal] = useState<ModalState>({ date: todayKey, isOpen: false });
  const [toast, setToast] = useState('');

  useButtonAnimations();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const isDark = settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
      document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#15151d' : '#f6f6fa');
    };
    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(settings.reduceMotion);
  }, [settings.reduceMotion]);

  const closeSleepModal = useCallback(() => {
    setSleepModal((current) => ({ ...current, isOpen: false }));
  }, []);

  const openSleepModal = (date = selectedDate) => {
    setSleepModal({ date: date > todayKey ? todayKey : date, isOpen: true });
  };

  const changeView = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
  };

  const saveEntry = (entry: SleepEntry, originalDate: string) => {
    setEntries((current) => {
      const next = { ...current };
      if (originalDate !== entry.date) delete next[originalDate];
      next[entry.date] = entry;
      return next;
    });
    setSelectedDate(entry.date);
    const date = fromDateKey(entry.date);
    setMonth(new Date(date.getFullYear(), date.getMonth(), 1, 12));
    closeSleepModal();
    setToast('Запись сна сохранена');
  };

  const deleteEntry = (date: string) => {
    setEntries((current) => {
      const next = { ...current };
      delete next[date];
      return next;
    });
    closeSleepModal();
    setToast('Запись удалена');
  };

  const replaceEntries = (nextEntries: SleepEntries, message: string) => {
    setEntries(nextEntries);
    setSelectedDate(todayKey);
    setMonth(currentMonth);
    setToast(message);
  };

  const titles: Record<AppView, { title: string; subtitle: string }> = {
    overview: { title: `${getGreeting()}!`, subtitle: 'Заботьтесь о ночи — и день скажет вам спасибо.' },
    calendar: { title: 'Календарь сна', subtitle: 'Все ваши ночи на одном экране.' },
    analytics: { title: 'Статистика сна', subtitle: 'Наблюдайте за ритмом и находите свои лучшие привычки.' },
    achievements: { title: 'Ваши достижения', subtitle: 'Каждая хорошая ночь приближает новую награду.' },
    settings: { title: 'Настройки', subtitle: 'Настройте приложение под свой ритм и комфорт.' },
  };

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} onViewChange={changeView} entries={entries} goal={goal} onGoalClick={() => changeView('settings')} />

      <main className="main-content">
        <div className="mobile-topbar">
          <button className="mobile-brand" type="button" onClick={() => changeView('overview')}><MoonStar size={21} fill="currentColor" /><strong>ночь<span>.</span></strong></button>
          <button className="icon-button" type="button" onClick={() => changeView('settings')} aria-label="Открыть настройки"><Settings2 size={20} /></button>
        </div>

        <header className="main-header">
          <div>
            <span className="header-date">{formatFullDate(new Date())}</span>
            <h1>{titles[activeView].title}</h1>
            <p>{titles[activeView].subtitle}</p>
          </div>
          <button className="primary-button add-sleep-button" type="button" onClick={() => openSleepModal(activeView === 'calendar' ? selectedDate : todayKey)}>
            <Plus size={18} /> <span>Добавить сон</span>
          </button>
        </header>

        <div className="view-transition" key={activeView}>
          {activeView === 'overview' && (
            <>
              <div className="section-context"><span>{formatMonth(month)}</span><span>{Object.keys(entries).length} записей в дневнике</span></div>
              <StatsCards entries={entries} month={month} goal={goal} />
              <div className="overview-grid">
                <SleepCalendar entries={entries} month={month} selectedDate={selectedDate} onMonthChange={setMonth} onSelectDate={setSelectedDate} />
                <div className="overview-side">
                  <DayDetails date={selectedDate} entry={entries[selectedDate]} goal={goal} onAdd={() => openSleepModal(selectedDate)} />
                  <WeeklyChart entries={entries} goal={goal} onOpenAnalytics={() => changeView('analytics')} />
                </div>
              </div>
            </>
          )}

          {activeView === 'calendar' && (
            <div className="focused-calendar-grid">
              <SleepCalendar entries={entries} month={month} selectedDate={selectedDate} onMonthChange={setMonth} onSelectDate={setSelectedDate} />
              <DayDetails date={selectedDate} entry={entries[selectedDate]} goal={goal} onAdd={() => openSleepModal(selectedDate)} />
            </div>
          )}

          {activeView === 'analytics' && <Analytics entries={entries} goal={goal} onAdd={() => openSleepModal(todayKey)} />}
          {activeView === 'achievements' && <Achievements entries={entries} goal={goal} />}
          {activeView === 'settings' && (
            <SettingsView
              entries={entries}
              goal={goal}
              settings={settings}
              onGoalChange={setGoal}
              onSettingsChange={setSettings}
              onImport={(imported) => replaceEntries(imported, 'Дневник восстановлен из копии')}
              onResetDemo={() => replaceEntries(createDemoEntries(), 'Демо-данные восстановлены')}
              onClearData={() => replaceEntries({}, 'Все записи удалены')}
            />
          )}
        </div>

        <footer className="app-footer"><span>ночь. — маленькие шаги к хорошему сну</span><span>Данные сохраняются локально</span></footer>
      </main>

      <nav className="mobile-nav" aria-label="Мобильная навигация">
        {mobileNavigation.map(({ id, label, icon: Icon }) => (
          <button type="button" key={id} className={activeView === id ? 'active' : ''} onClick={() => changeView(id)}><Icon size={20} /><span>{label}</span></button>
        ))}
      </nav>

      {sleepModal.isOpen && (
        <SleepModal
          key={`${sleepModal.date}-${entries[sleepModal.date] ? 'edit' : 'new'}`}
          date={sleepModal.date}
          entry={entries[sleepModal.date]}
          defaultBedTime={settings.targetBedTime}
          defaultWakeTime={settings.targetWakeTime}
          onClose={closeSleepModal}
          onSave={saveEntry}
          onDelete={deleteEntry}
        />
      )}
      {toast && <div className="toast" role="status"><CheckCircle2 size={19} />{toast}</div>}
    </div>
  );
}
