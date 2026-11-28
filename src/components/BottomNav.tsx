import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { AppRoute } from '../types/tournament';
import { Icon } from './Icon';

export function BottomNav() {
  const { route, navigate, t } = useTournament();

  const tabs: {
    id: 'home' | 'schedule' | 'groups' | 'stats' | 'teams';
    icon: string;
    labelAr: string;
    labelEn: string;
  }[] = [
    { id: 'home', icon: 'home', labelAr: 'الرئيسية', labelEn: 'Home' },
    { id: 'schedule', icon: 'calendar_month', labelAr: 'المباريات', labelEn: 'Schedule' },
    { id: 'groups', icon: 'table_chart', labelAr: 'المجموعات', labelEn: 'Groups' },
    { id: 'stats', icon: 'leaderboard', labelAr: 'الإحصائيات', labelEn: 'Stats' },
    { id: 'teams', icon: 'groups', labelAr: 'الفرق', labelEn: 'Teams' },
  ];

  const activeId =
    route.name === 'knockout'
      ? 'groups'
      : route.name === 'match'
        ? 'schedule'
        : route.name === 'team'
          ? 'teams'
          : route.name;

  return (
    <nav
      aria-label={t('التنقل الرئيسي', 'Main Navigation')}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-low/95 backdrop-blur-md border-t border-outline-variant"
    >
      <div className="max-w-md mx-auto grid grid-cols-5">
        {tabs.map((tab) => {
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate({ name: tab.id } as AppRoute)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[60px] flex flex-col items-center justify-center gap-1 transition-colors duration-100 cursor-pointer ${
                isActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Icon name={tab.icon} className="text-[22px]" filled={isActive} />
              <span className="font-label text-[11px] leading-[16px] font-bold whitespace-nowrap">
                {t(tab.labelAr, tab.labelEn)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
