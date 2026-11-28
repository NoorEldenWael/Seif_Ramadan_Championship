import React, { useState } from 'react';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';

export function StatsPage() {
  const { getTopScorers, getCardStandings, getCleanSheets, navigate, t } = useTournament();
  const [activeTab, setActiveTab] = useState<'scorers' | 'cards' | 'cleansheets'>('scorers');

  const scorers = getTopScorers();
  const cards = getCardStandings();
  const cleanSheets = getCleanSheets();

  return (
    <>
      <TopHeader
        titleAr="الإحصائيات"
        titleEn="Tournament Stats"
        subtitleAr="الهدافون · البطاقات · الحراس"
        subtitleEn="Scorers · Cards · Clean Sheets"
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-6">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label={t('أقسام الإحصائيات', 'Tournament Statistics Tabs')}
          className="grid grid-cols-3 gap-1 p-1 rounded-md bg-surface-container-low border border-outline-variant"
        >
          {(
            [
              { id: 'scorers', ar: 'الهدافون', en: 'Scorers' },
              { id: 'cards', ar: 'البطاقات', en: 'Cards' },
              { id: 'cleansheets', ar: 'الحراس', en: 'Keepers' },
            ] as const
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-2 py-2 rounded font-label text-[14px] font-bold transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {t(tab.ar, tab.en)}
              </button>
            );
          })}
        </div>

        {/* Panel 1: Top Scorers */}
        {activeTab === 'scorers' && (
          <div role="tabpanel" className="rounded-md bg-surface-container border border-outline-variant divide-y divide-outline-variant">
            {scorers.length === 0 ? (
              <div className="p-6 text-center font-body text-[14px] text-on-surface-variant">
                {t('لم تسجل أهداف بعد', 'No goals recorded yet')}
              </div>
            ) : (
              scorers.map((row, idx) => (
                <button
                  key={row.player.id}
                  type="button"
                  onClick={() => navigate({ name: 'team', teamId: row.team.id })}
                  className="w-full text-start p-4 flex items-center justify-between gap-3 transition-colors hover:bg-surface-container-high cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-title text-[16px] font-semibold w-6 text-center tabular-nums ${
                        idx === 0 ? 'text-secondary' : 'text-on-surface-variant'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                        {t(row.player.nameAr, row.player.nameEn)}
                      </span>
                      <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                        {t(row.team.nameAr, row.team.nameEn)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`font-headline text-[20px] leading-[28px] font-bold tabular-nums ${
                      idx === 0 ? 'text-primary' : 'text-on-surface'
                    }`}
                  >
                    {row.goals}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        {/* Panel 2: Cards */}
        {activeTab === 'cards' && (
          <div role="tabpanel" className="rounded-md bg-surface-container border border-outline-variant divide-y divide-outline-variant">
            {cards.length === 0 ? (
              <div className="p-6 text-center font-body text-[14px] text-on-surface-variant">
                {t('لا توجد بطاقات مسجلة', 'No cards recorded')}
              </div>
            ) : (
              cards.map((row) => {
                const hasRed = row.redCards > 0;
                return (
                  <button
                    key={row.player.id}
                    type="button"
                    onClick={() => navigate({ name: 'team', teamId: row.team.id })}
                    className="w-full text-start p-4 flex items-center justify-between gap-3 transition-colors hover:bg-surface-container-high cursor-pointer"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                          {t(row.player.nameAr, row.player.nameEn)}
                        </span>
                        {row.suspended && (
                          <span
                            role="status"
                            className="inline-flex items-center px-2 py-0.5 rounded-sm bg-error-container text-on-error-container font-label text-[12px] font-bold"
                          >
                            {t('موقوف', 'Suspended')}
                          </span>
                        )}
                      </div>
                      <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                        {t(row.team.nameAr, row.team.nameEn)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 tabular-nums shrink-0">
                      {row.redCards > 0 && (
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-5 rounded-sm bg-error inline-block"
                            aria-label={t('حمراء', 'Red')}
                          />
                          <span className="font-title text-[16px] font-semibold text-error">
                            {row.redCards}
                          </span>
                        </div>
                      )}
                      {row.yellowCards > 0 && (
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-5 rounded-sm bg-secondary inline-block"
                            aria-label={t('صفراء', 'Yellow')}
                          />
                          <span className="font-title text-[16px] font-semibold text-secondary">
                            {row.yellowCards}
                          </span>
                        </div>
                      )}
                      {!hasRed && row.yellowCards === 0 && (
                        <span className="font-title text-[16px] text-on-surface-variant">0</span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Panel 3: Clean Sheets */}
        {activeTab === 'cleansheets' && (
          <div role="tabpanel" className="rounded-md bg-surface-container border border-outline-variant divide-y divide-outline-variant">
            {cleanSheets.length === 0 ? (
              <div className="p-6 text-center font-body text-[14px] text-on-surface-variant">
                {t('لا توجد شباك نظيفة مسجلة بعد', 'No clean sheets recorded yet')}
              </div>
            ) : (
              cleanSheets.map((row, idx) => (
                <button
                  key={row.team.id}
                  type="button"
                  onClick={() => navigate({ name: 'team', teamId: row.team.id })}
                  className="w-full text-start p-4 flex items-center justify-between gap-3 transition-colors hover:bg-surface-container-high cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-title text-[16px] font-semibold w-6 text-center tabular-nums ${
                        idx === 0 ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                        {t(row.player.nameAr, row.player.nameEn)}
                      </span>
                      <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                        {t(`${row.team.nameAr} · حارس مرمى`, `${row.team.nameEn} · Goalkeeper`)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`font-headline text-[20px] leading-[28px] font-bold tabular-nums ${
                      idx === 0 ? 'text-primary' : 'text-on-surface'
                    }`}
                  >
                    {row.cleanSheets}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </main>
    </>
  );
}
