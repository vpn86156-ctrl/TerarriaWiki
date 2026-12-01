import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Award, Bird, CalendarCheck, Check, Crown, Flame, LockKeyhole, Medal, MoonStar, Sparkles, Star, Target, Trophy } from 'lucide-react';
import type { SleepEntries } from '../types';
import { addDays, formatDuration, fromDateKey, toDateKey } from '../utils/date';

interface AchievementsProps {
  entries: SleepEntries;
  goal: number;
}

type Filter = 'all' | 'unlocked' | 'progress';

interface Achievement {
  id: string;
  title: string;
  description: string;
  target: number;
  value: number;
  unit: string;
  icon: LucideIcon;
  color: string;
}

function getMetrics(entries: SleepEntries, goal: number) {
  const list = Object.values(entries).sort((a, b) => a.date.localeCompare(b.date));
  let entryStreak = 0;
  let goalStreak = 0;
  let longestEntryStreak = 0;
  let longestGoalStreak = 0;
  let previousDate = '';
  const monthCounts: Record<string, number> = {};

  list.forEach((entry) => {
    const isConsecutive = previousDate && toDateKey(addDays(fromDateKey(previousDate), 1)) === entry.date;
    entryStreak = isConsecutive ? entryStreak + 1 : 1;
    goalStreak = entry.minutes >= goal ? (isConsecutive ? goalStreak + 1 : 1) : 0;
    longestEntryStreak = Math.max(longestEntryStreak, entryStreak);
    longestGoalStreak = Math.max(longestGoalStreak, goalStreak);
    previousDate = entry.date;
    const month = entry.date.slice(0, 7);
    monthCounts[month] = (monthCounts[month] ?? 0) + 1;
  });

  return {
    total: list.length,
    totalHours: Math.floor(list.reduce((sum, entry) => sum + entry.minutes, 0) / 60),
    eightHours: list.filter((entry) => entry.minutes >= 480).length,
    nineHours: list.filter((entry) => entry.minutes >= 540).length,
    excellent: list.filter((entry) => entry.quality === 'great').length,
    early: list.filter((entry) => Number(entry.wakeTime.split(':')[0]) < 7).length,
    longestEntryStreak,
    longestGoalStreak,
    bestMonth: Math.max(0, ...Object.values(monthCounts)),
  };
}

export function Achievements({ entries, goal }: AchievementsProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const metrics = useMemo(() => getMetrics(entries, goal), [entries, goal]);
  const achievements: Achievement[] = [
    { id: 'first', title: 'Первая звезда', description: 'Добавьте первую запись в дневник сна', target: 1, value: metrics.total, unit: 'запись', icon: Star, color: 'violet' },
    { id: 'week', title: 'Неделя заботы', description: 'Ведите дневник 7 ночей подряд', target: 7, value: metrics.longestEntryStreak, unit: 'ночей', icon: Flame, color: 'orange' },
    { id: 'eight', title: 'Клуб 8 часов', description: 'Выспитесь 10 ночей по 8 часов и дольше', target: 10, value: metrics.eightHours, unit: 'ночей', icon: MoonStar, color: 'mint' },
    { id: 'goal', title: 'В своём ритме', description: `Достигните цели ${formatDuration(goal, true)} пять ночей подряд`, target: 5, value: metrics.longestGoalStreak, unit: 'ночей', icon: Target, color: 'blue' },
    { id: 'fresh', title: 'Свежая голова', description: 'Получите 5 оценок самочувствия «Отлично»', target: 5, value: metrics.excellent, unit: 'оценок', icon: Sparkles, color: 'pink' },
    { id: 'early', title: 'Ранняя птица', description: 'Запишите 5 подъёмов раньше 07:00', target: 5, value: metrics.early, unit: 'подъёмов', icon: Bird, color: 'yellow' },
    { id: 'royal', title: 'Королевский сон', description: 'Поспите 9 часов и дольше три ночи', target: 3, value: metrics.nineHours, unit: 'ночи', icon: Crown, color: 'violet' },
    { id: 'hundred', title: '100 часов сна', description: 'Накопите 100 часов сна в дневнике', target: 100, value: metrics.totalHours, unit: 'часов', icon: Medal, color: 'orange' },
    { id: 'month', title: 'Мастер дневника', description: 'Сделайте 30 записей за один месяц', target: 30, value: metrics.bestMonth, unit: 'записей', icon: CalendarCheck, color: 'mint' },
  ];
  const unlockedCount = achievements.filter((achievement) => achievement.value >= achievement.target).length;
  const experience = metrics.total * 10 + unlockedCount * 75;
  const level = Math.floor(experience / 300) + 1;
  const levelProgress = ((experience % 300) / 300) * 100;
  const visible = achievements.filter((achievement) => {
    const unlocked = achievement.value >= achievement.target;
    return filter === 'all' || (filter === 'unlocked' && unlocked) || (filter === 'progress' && !unlocked);
  });

  return (
    <div className="achievements-view">
      <section className="achievement-hero">
        <div className="hero-star hero-star-one"><Star size={18} fill="currentColor" /></div>
        <div className="hero-star hero-star-two"><Sparkles size={24} /></div>
        <div className="level-medallion"><Trophy size={29} /><span>Уровень</span><strong>{level}</strong></div>
        <div className="achievement-hero-copy">
          <span className="hero-overline">Ваша коллекция привычек</span>
          <h2>Маленькие победы каждую ночь</h2>
          <p>Достижения открываются автоматически по мере ведения дневника.</p>
          <div className="level-progress-label"><span>{experience} XP</span><span>{300 - (experience % 300)} XP до уровня {level + 1}</span></div>
          <div className="level-progress-track"><span style={{ width: `${levelProgress}%` }} /></div>
        </div>
        <div className="achievement-hero-stats">
          <div><strong>{unlockedCount}<span> / {achievements.length}</span></strong><span>наград получено</span></div>
          <div><strong>{metrics.longestEntryStreak}</strong><span>ночей — лучшая серия</span></div>
        </div>
      </section>

      <div className="achievements-toolbar">
        <div><span className="section-eyebrow">Коллекция</span><h2>Ваши достижения</h2></div>
        <div className="achievement-filters" aria-label="Фильтр достижений">
          <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Все <span>{achievements.length}</span></button>
          <button type="button" className={filter === 'unlocked' ? 'active' : ''} onClick={() => setFilter('unlocked')}>Получены <span>{unlockedCount}</span></button>
          <button type="button" className={filter === 'progress' ? 'active' : ''} onClick={() => setFilter('progress')}>В процессе <span>{achievements.length - unlockedCount}</span></button>
        </div>
      </div>

      {visible.length ? (
        <div className="achievements-grid">
          {visible.map((achievement, index) => {
            const unlocked = achievement.value >= achievement.target;
            const progress = Math.min(100, (achievement.value / achievement.target) * 100);
            const Icon = achievement.icon;
            return (
              <article
                className={`card achievement-card ${unlocked ? 'unlocked' : 'locked'}`}
                key={achievement.id}
                style={{ '--achievement-index': index } as CSSProperties}
              >
                <div className="achievement-card-top">
                  <span className={`achievement-icon achievement-${achievement.color}`}><Icon size={25} /></span>
                  <span className={`achievement-status ${unlocked ? 'earned' : ''}`}>
                    {unlocked ? <><Check size={14} /> Получено</> : <><LockKeyhole size={13} /> В процессе</>}
                  </span>
                </div>
                <h3>{achievement.title}</h3>
                <p>{achievement.description}</p>
                <div className="achievement-progress-track"><span className={`progress-${achievement.color}`} style={{ width: `${progress}%` }} /></div>
                <div className="achievement-progress-copy">
                  <span>{unlocked ? 'Достижение открыто' : `${Math.min(achievement.value, achievement.target)} из ${achievement.target} ${achievement.unit}`}</span>
                  <strong>{Math.round(progress)}%</strong>
                </div>
                {unlocked && <Award className="achievement-watermark" size={76} strokeWidth={1} />}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card achievements-empty"><Award size={34} /><h3>Здесь пока пусто</h3><p>Продолжайте вести дневник — новые награды уже близко.</p></div>
      )}
    </div>
  );
}
