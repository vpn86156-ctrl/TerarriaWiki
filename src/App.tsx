import { useCallback, useEffect, useState } from 'react';
import { BarChart3, CalendarDays, CheckCircle2, ChevronRight, Download, LayoutDashboard, Menu, MoonStar, Plus, Settings2, Trophy, X } from 'lucide-react';
import { Achievements } from './components/Achievements';
import { Analytics } from './components/Analytics';
import { DayDetails } from './components/DayDetails';
import { DayInsights } from './components/DayInsights';
import { InstallHelpModal } from './components/InstallHelpModal';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SleepCalendar } from './components/SleepCalendar';
import { SleepModal } from './components/SleepModal';
import { StatsCards } from './components/StatsCards';
import { WeeklyChart } from './components/WeeklyChart';
import { createDemoEntries } from './data';
import { useButtonAnimations } from './hooks/useButtonAnimations';
import { useInstallApp } from './hooks/useInstallApp';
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

type MobileNavigationId = AppView | 'more';

const mobileNavigation: Array<{ id: MobileNavigationId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Главная', icon: LayoutDashboard },
  { id: 'calendar', label: 'Календарь', icon: CalendarDays },
  { id: 'achievements', label: 'Награды', icon: Trophy },
  { id: 'more', label: 'Ещё', icon: Menu },
];

export default function App() {
  const [entries, setEntries] = useLocalStorage<SleepEntries>('noch.sleep.entries.v1', createDemoEntries);
  const [goal, setGoal] = useLocalStorage<number>('noch.sleep.goal.v1', () => 480);
  const [settings, setSettings] = useLocalStorage<SleepSettings>('noch.sleep.settings.v1', () => defaultSettings);
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [month, setMonth] = useState(currentMonth);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [sleepModal, setSleepModal] = useState<ModalState>({
    date: todayKey,
    isOpen: new URLSearchParams(window.location.search).get('action') === 'add',
  });
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [toast, setToast] = useState('');

  useButtonAnimations();
  const { isInstalled, isIos, requestInstall } = useInstallApp();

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

  useEffect(() => {
    if (!mobileMoreOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMoreOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.body.classList.add('sheet-open');
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.classList.remove('sheet-open');
    };
  }, [mobileMoreOpen]);

  const closeSleepModal = useCallback(() => {
    setSleepModal((current) => ({ ...current, isOpen: false }));
  }, []);

  const openSleepModal = (date = selectedDate) => {
    setSleepModal({ date: date > todayKey ? todayKey : date, isOpen: true });
  };

  const openCalendarDate = (date: string) => {
    setSelectedDate(date);
    openSleepModal(date);
  };

  const changeView = (view: AppView) => {
    setActiveView(view);
    setMobileMoreOpen(false);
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

  const installApp = async () => {
    setMobileMoreOpen(false);
    const result = await requestInstall();
    if (result === 'accepted') setToast('Приложение установлено на устройство');
    if (result === 'installed') setToast('Приложение уже установлено');
    if (result === 'help') setInstallHelpOpen(true);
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
          <span className="mobile-diary-label">Личный дневник</span>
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
              <button className="mobile-stats-link" type="button" onClick={() => changeView('analytics')}>
                <BarChart3 size={20} /><span>Посмотреть статистику</span><ChevronRight size={19} />
              </button>
              <div className="overview-grid">
                <SleepCalendar entries={entries} month={month} selectedDate={selectedDate} onMonthChange={setMonth} onSelectDate={setSelectedDate} />
                <div className="overview-side">
                  <DayDetails date={selectedDate} entry={entries[selectedDate]} goal={goal} onAdd={() => openSleepModal(selectedDate)} />
                  <WeeklyChart entries={entries} goal={goal} onOpenAnalytics={() => changeView('analytics')} />
                </div>
              </div>
              <DayInsights date={selectedDate} entries={entries} goal={goal} onEdit={() => openSleepModal(selectedDate)} />
            </>
          )}

          {activeView === 'calendar' && (
            <div className="focused-calendar-grid">
              <SleepCalendar entries={entries} month={month} selectedDate={selectedDate} onMonthChange={setMonth} onSelectDate={setSelectedDate} onOpenDate={openCalendarDate} />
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
              onInstall={() => void installApp()}
              isInstalled={isInstalled}
            />
          )}
        </div>

        <footer className="app-footer"><span>ночь. — маленькие шаги к хорошему сну</span><span>Данные сохраняются локально</span></footer>
      </main>

      <nav className="mobile-nav" aria-label="Мобильная навигация">
        {mobileNavigation.map(({ id, label, icon: Icon }) => {
          const isMoreActive = id === 'more' && (activeView === 'analytics' || activeView === 'settings');
          return (
            <button
              type="button"
              key={id}
              className={activeView === id || isMoreActive ? 'active' : ''}
              onClick={() => id === 'more' ? setMobileMoreOpen(true) : changeView(id)}
              aria-expanded={id === 'more' ? mobileMoreOpen : undefined}
            ><Icon size={21} /><span>{label}</span></button>
          );
        })}
      </nav>

      {mobileMoreOpen && (
        <div className="mobile-more-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setMobileMoreOpen(false)}>
          <section className="mobile-more-sheet" role="dialog" aria-modal="true" aria-labelledby="mobile-more-title">
            <div className="mobile-sheet-handle" />
            <div className="mobile-sheet-heading"><h2 id="mobile-more-title">Выберите раздел</h2><button className="icon-button" type="button" onClick={() => setMobileMoreOpen(false)} aria-label="Закрыть"><X size={21} /></button></div>
            <button className="mobile-more-item" type="button" onClick={() => changeView('analytics')}>
              <span className="mobile-more-icon"><BarChart3 size={24} /></span><span><strong>Статистика сна</strong><small>Графики, серии и дни недели</small></span><ChevronRight size={21} />
            </button>
            <button className="mobile-more-item" type="button" onClick={() => changeView('settings')}>
              <span className="mobile-more-icon"><Settings2 size={24} /></span><span><strong>Настройки</strong><small>Цель, тема и резервные копии</small></span><ChevronRight size={21} />
            </button>
            <button className="mobile-more-item install-more-item" type="button" onClick={() => void installApp()}>
              <span className="mobile-more-icon"><Download size={24} /></span><span><strong>{isInstalled ? 'Приложение установлено' : 'Установить приложение'}</strong><small>Быстрый доступ и работа офлайн</small></span><ChevronRight size={21} />
            </button>
          </section>
        </div>
      )}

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
      {installHelpOpen && <InstallHelpModal isIos={isIos} onClose={() => setInstallHelpOpen(false)} />}
      {toast && <div className="toast" role="status"><CheckCircle2 size={19} />{toast}</div>}
    </div>
  );
}
