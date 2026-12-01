import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { AlertTriangle, BedDouble, Check, CheckCircle2, Database, Download, FileJson, Monitor, Moon, RotateCcw, ShieldCheck, Smartphone, Sun, Sunrise, Target, Trash2, Upload } from 'lucide-react';
import type { SleepEntries, SleepEntry, SleepSettings, ThemePreference } from '../types';
import { formatDurationLong } from '../utils/date';

interface SettingsViewProps {
  entries: SleepEntries;
  goal: number;
  settings: SleepSettings;
  onGoalChange: (goal: number) => void;
  onSettingsChange: (settings: SleepSettings) => void;
  onImport: (entries: SleepEntries) => void;
  onResetDemo: () => void;
  onClearData: () => void;
  onInstall: () => void;
  isInstalled: boolean;
}

const themeOptions: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
  { value: 'light', label: 'Светлая', icon: Sun },
  { value: 'dark', label: 'Тёмная', icon: Moon },
  { value: 'system', label: 'Как в системе', icon: Monitor },
];

function isEntry(value: unknown): value is SleepEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<SleepEntry>;
  return typeof entry.date === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
    && typeof entry.minutes === 'number'
    && Number.isFinite(entry.minutes)
    && entry.minutes >= 0
    && entry.minutes <= 1440
    && typeof entry.bedTime === 'string'
    && typeof entry.wakeTime === 'string'
    && ['poor', 'okay', 'good', 'great'].includes(entry.quality ?? '')
    && typeof entry.note === 'string';
}

export function SettingsView({
  entries,
  goal,
  settings,
  onGoalChange,
  onSettingsChange,
  onImport,
  onResetDemo,
  onClearData,
  onInstall,
  isInstalled,
}: SettingsViewProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmAction, setConfirmAction] = useState<'clear' | 'reset' | null>(null);
  const [dataMessage, setDataMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const entryCount = Object.keys(entries).length;
  const dataSize = Math.max(1, Math.round(JSON.stringify(entries).length / 1024));

  const update = <K extends keyof SleepSettings>(key: K, value: SleepSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const exportData = () => {
    const payload = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), goal, settings, entries }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `noch-sleep-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setDataMessage({ type: 'success', text: 'Резервная копия скачана' });
  };

  const importData = async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const imported = parsed && typeof parsed === 'object' && 'entries' in parsed
        ? (parsed as { entries: unknown }).entries
        : parsed;
      if (!imported || typeof imported !== 'object' || Array.isArray(imported)) throw new Error('invalid');
      const values = Object.values(imported);
      if (!values.every(isEntry)) throw new Error('invalid');
      const normalized = Object.fromEntries(values.map((entry) => [entry.date, entry]));
      onImport(normalized);
      setDataMessage({ type: 'success', text: `Импортировано записей: ${values.length}` });
    } catch {
      setDataMessage({ type: 'error', text: 'Не удалось прочитать файл. Выберите резервную копию приложения.' });
    }
  };

  return (
    <div className="settings-view">
      <div className="settings-autosave"><span><CheckCircle2 size={17} /> Все изменения сохраняются автоматически</span><span>{entryCount} записей · {dataSize} КБ</span></div>

      <div className="settings-grid">
        <section className="card settings-card settings-rhythm">
          <div className="settings-card-heading"><span className="settings-heading-icon"><Target size={21} /></span><div><h2>Цель и режим</h2><p>Персональный ориентир на каждую ночь</p></div></div>
          <div className="settings-goal-value"><strong>{formatDurationLong(goal)}</strong><span>цель сна</span></div>
          <input
            className="duration-range"
            type="range"
            min="360"
            max="600"
            step="30"
            value={goal}
            onChange={(event) => onGoalChange(Number(event.target.value))}
            style={{ '--range-progress': `${((goal - 360) / 240) * 100}%` } as CSSProperties}
            aria-label="Цель сна"
          />
          <div className="range-labels"><span>6 ч</span><span>8 ч</span><span>10 ч</span></div>
          <div className="settings-time-grid">
            <label><span className="field-label"><BedDouble size={16} /> Желаемый отбой</span><input className="text-input" type="time" value={settings.targetBedTime} onChange={(event) => update('targetBedTime', event.target.value)} /></label>
            <label><span className="field-label"><Sunrise size={16} /> Желаемый подъём</span><input className="text-input" type="time" value={settings.targetWakeTime} onChange={(event) => update('targetWakeTime', event.target.value)} /></label>
          </div>
        </section>

        <section className="card settings-card settings-appearance">
          <div className="settings-card-heading"><span className="settings-heading-icon appearance"><Sun size={21} /></span><div><h2>Внешний вид</h2><p>Выберите комфортное оформление</p></div></div>
          <span className="field-label settings-group-label">Тема интерфейса</span>
          <div className="theme-options">
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" className={settings.theme === value ? 'selected' : ''} onClick={() => update('theme', value)} aria-pressed={settings.theme === value}>
                <Icon size={20} /><span>{label}</span>{settings.theme === value && <Check size={15} className="theme-check" />}
              </button>
            ))}
          </div>
          <div className="motion-setting">
            <div><strong>Меньше анимаций</strong><span>Отключить появление, пульсацию и эффекты нажатия</span></div>
            <button
              className={`switch-control ${settings.reduceMotion ? 'enabled' : ''}`}
              type="button"
              role="switch"
              aria-checked={settings.reduceMotion}
              onClick={() => update('reduceMotion', !settings.reduceMotion)}
            ><span /></button>
          </div>
        </section>

        <section className="card settings-card settings-data">
          <div className="settings-card-heading"><span className="settings-heading-icon data"><Database size={21} /></span><div><h2>Мои данные</h2><p>Резервная копия и управление дневником</p></div></div>
          <div className="data-actions">
            <button type="button" className="data-action-button" onClick={exportData}><span className="data-action-icon"><Download size={20} /></span><span><strong>Экспортировать</strong><small>Скачать дневник в JSON</small></span><FileJson size={18} /></button>
            <button type="button" className="data-action-button" onClick={() => fileInput.current?.click()}><span className="data-action-icon"><Upload size={20} /></span><span><strong>Импортировать</strong><small>Восстановить резервную копию</small></span><Upload size={17} /></button>
            <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void importData(file); event.target.value = ''; }} />
          </div>
          {dataMessage && <div className={`data-message ${dataMessage.type}`} role="status">{dataMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}{dataMessage.text}</div>}
          <div className="privacy-card"><ShieldCheck size={20} /><div><strong>Только на вашем устройстве</strong><p>Записи не отправляются на сервер. Экспортируйте копию перед очисткой данных браузера.</p></div></div>
        </section>

        <section className="card settings-card settings-reset">
          <div className="settings-card-heading"><span className="settings-heading-icon reset"><RotateCcw size={21} /></span><div><h2>Дневник</h2><p>Начать заново или вернуть демонстрацию</p></div></div>
          <button type="button" className="settings-outline-button" onClick={() => setConfirmAction('reset')}><RotateCcw size={17} /> Восстановить демо-данные</button>
          <button type="button" className="settings-outline-button danger" onClick={() => setConfirmAction('clear')}><Trash2 size={17} /> Удалить все записи</button>
          {confirmAction && (
            <div className="settings-confirm">
              <AlertTriangle size={20} />
              <p>{confirmAction === 'clear' ? 'Удалить все записи без возможности восстановления?' : 'Заменить текущий дневник демонстрационными записями?'}</p>
              <div><button type="button" className="secondary-button" onClick={() => setConfirmAction(null)}>Отмена</button><button type="button" className="primary-button" onClick={() => { if (confirmAction === 'clear') onClearData(); else onResetDemo(); setConfirmAction(null); }}>Подтвердить</button></div>
            </div>
          )}
        </section>

        <section className="card settings-card settings-install">
          <div className="settings-card-heading"><span className="settings-heading-icon install"><Smartphone size={22} /></span><div><h2>Приложение на вашем устройстве</h2><p>Быстрый запуск с главного экрана и доступ к дневнику даже без интернета</p></div></div>
          <button className="primary-button install-settings-button" type="button" onClick={onInstall} disabled={isInstalled}>
            {isInstalled ? <><Check size={19} /> Приложение установлено</> : <><Download size={19} /> Установить приложение</>}
          </button>
        </section>
      </div>
    </div>
  );
}
