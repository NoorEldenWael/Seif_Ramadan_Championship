import React from 'react';
import { Icon } from '../components/Icon';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';
import { GroupId } from '../types/tournament';

export function TeamsPage() {
  const { teams, navigate, t } = useTournament();

  const renderGroupSection = (groupId: GroupId) => {
    const groupTeams = teams.filter((team) => team.group === groupId);
    return (
      <section className="flex flex-col gap-2.5">
        <h2 className="font-headline text-[20px] leading-[28px] font-bold text-primary">
          {groupId === 'A' ? t('المجموعة أ', 'Group A') : t('المجموعة ب', 'Group B')}
        </h2>
        <div className="grid grid-cols-1 gap-2.5">
          {groupTeams.map((team) => (
            <button
              key={team.id}
              type="button"
              onClick={() => navigate({ name: 'team', teamId: team.id })}
              className="min-h-[60px] w-full text-start rounded-md bg-surface-container border border-outline-variant px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center ${
                    team.accent === 'secondary' ? 'text-secondary' : 'text-primary'
                  }`}
                >
                  <Icon name="shield" className="text-[20px]" />
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                    {t(team.nameAr, team.nameEn)}
                  </span>
                  <span className="font-label text-[12px] text-on-surface-variant tabular-nums">
                    {t(`${team.players.length} لاعبين`, `${team.players.length} Players`)}
                  </span>
                </div>
              </div>
              <Icon name="chevron_left" className="text-[18px] text-on-surface-variant" flipOnLtr />
            </button>
          ))}
        </div>
      </section>
    );
  };

  return (
    <>
      <TopHeader
        titleAr="الفرق المشاركة"
        titleEn="Participating Teams"
        subtitleAr={`${teams.length} فرق في مجموعتين`}
        subtitleEn={`${teams.length} Teams in 2 Groups`}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-4 md:py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {renderGroupSection('A')}
          {renderGroupSection('B')}
        </div>
      </main>
    </>
  );
}
