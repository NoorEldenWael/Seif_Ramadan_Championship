import React, { useMemo, useState } from 'react';
import { MatchCard } from '../components/MatchCard';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';
import { Match } from '../types/tournament';

export function SchedulePage() {
  const { matches, t } = useTournament();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'finished'>('all');

  const filtered = useMemo(() => {
    const list = matches.filter((m) => {
      if (filter === 'upcoming') return m.status === 'upcoming';
      if (filter === 'finished') return m.status === 'finished';
      return true;
    });

    // Upcoming first, then finished (matching Schedule.html ordering)
    return [...list].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'upcoming' ? -1 : 1;
      return 0;
    });
  }, [matches, filter]);

  const groupedByDay = useMemo(() => {
    const groups: { key: string; dayTitleAr: string; dayTitleEn: string; pitchAr: string; pitchEn: string; items: Match[] }[] = [];
    for (const m of filtered) {
      const key = `${m.dayTitleAr}|${m.status}`;
      const existing = groups.find((g) => g.key === key);
      if (existing) {
        existing.items.push(m);
      } else {
        groups.push({
          key,
          dayTitleAr: m.dayTitleAr,
          dayTitleEn: m.dayTitleEn,
          pitchAr: m.pitchAr,
          pitchEn: m.pitchEn,
          items: [m],
        });
      }
    }
    return groups;
  }, [filtered]);

  return (
    <>
      <TopHeader
        titleAr="جدول المباريات"
        titleEn="Match Schedule"
        subtitleAr="جميع المباريات الساعة 10:00 م"
        subtitleEn="All matches at 10:00 PM"
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-6">
        {/* Filter Controls */}
        <div
          role="tablist"
          aria-label={t('تصفية المباريات', 'Filter Matches')}
          className="max-w-md grid grid-cols-3 gap-1 p-1 rounded-md bg-surface-container-low border border-outline-variant"
        >
          {(
            [
              { id: 'all', ar: 'الكل', en: 'All' },
              { id: 'upcoming', ar: 'القادمة', en: 'Upcoming' },
              { id: 'finished', ar: 'المنتهية', en: 'Finished' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] px-3 py-1.5 rounded font-label text-[13px] font-bold transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {t(tab.ar, tab.en)}
              </button>
            );
          })}
        </div>

        {/* Grouped Matchday List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groupedByDay.map((group) => (
            <section key={group.key} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-[18px] leading-[26px] font-semibold text-on-surface">
                  {t(group.dayTitleAr, group.dayTitleEn)}
                </h2>
                <span className="font-label text-[12px] leading-[16px] font-bold text-primary">
                  {t('ملعب الحي', 'Main Pitch')}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {group.items.map((match) => (
                  <MatchCard key={match.id} match={match} showDateInMeta={false} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
