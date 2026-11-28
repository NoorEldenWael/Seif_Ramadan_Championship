import React from 'react';
import { MatchCard } from '../components/MatchCard';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';

export function TeamPage({ teamId }: { teamId: string }) {
  const { teams, matches, getGroupStandings, t } = useTournament();

  const team = teams.find((item) => item.id === teamId) || teams[0];
  const standings = getGroupStandings(team.group);
  const rankIdx = standings.findIndex((row) => row.team.id === team.id);
  const rankRow = standings[rankIdx];
  const pts = rankRow?.pts ?? 0;

  const groupLabelAr = team.group === 'A' ? 'المجموعة أ' : 'المجموعة ب';
  const groupLabelEn = `Group ${team.group}`;
  const rankTextAr = rankIdx === 0 ? `المتصدر (${pts} نقاط)` : `المركز ${rankIdx + 1} (${pts} نقاط)`;
  const rankTextEn = rankIdx === 0 ? `Leader (${pts} Pts)` : `Rank #${rankIdx + 1} (${pts} Pts)`;

  const teamMatches = matches.filter(
    (m) => m.homeTeamId === team.id || m.awayTeamId === team.id
  );

  return (
    <>
      <TopHeader
        titleAr={`فريق ${team.nameAr}`}
        titleEn={team.nameEn}
        subtitleAr={`${groupLabelAr} · ${rankTextAr}`}
        subtitleEn={`${groupLabelEn} · ${rankTextEn}`}
        subtitleAccent="primary"
        backTo={{ name: 'teams' }}
        backLabelAr="رجوع للفرق"
        backLabelEn="Back to Teams"
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-4 md:py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Players List (Names only, no photos or numbers) */}
          <section className="md:col-span-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                {t('قائمة اللاعبين', 'Players')}
              </h2>
              <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
                {t(`${team.players.length} لاعبين`, `${team.players.length} Players`)}
              </span>
            </div>

            <div className="rounded-md bg-surface-container border border-outline-variant divide-y divide-outline-variant">
              {team.players.map((player) => (
                <div key={player.id} className="px-4 py-3">
                  <span className="font-body text-[16px] leading-[24px] font-medium text-on-surface">
                    {t(player.nameAr, player.nameEn)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Team Matches */}
          <section className="md:col-span-7 flex flex-col gap-3">
            <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
              {t('مباريات الفريق', 'Team Matches')}
            </h2>

            {teamMatches.length === 0 ? (
              <div className="rounded-md bg-surface-container border border-outline-variant p-4 font-body text-[14px] text-on-surface-variant">
                {t('لا توجد مباريات مجدولة لهذا الفريق حالياً', 'No matches scheduled for this team yet')}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {teamMatches.map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
