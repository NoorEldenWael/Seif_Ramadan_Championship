import React from 'react';
import { Icon } from '../components/Icon';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';
import { Match } from '../types/tournament';

export function KnockoutBracketPage() {
  const { matches, awards, getTeamById, navigate, t } = useTournament();

  const qfMatches = matches.filter((m) => m.stage === 'qf');
  const sfMatches = matches.filter((m) => m.stage === 'sf');
  const finalMatch = matches.find((m) => m.stage === 'final');

  const championTeam = awards.championTeamId ? getTeamById(awards.championTeamId) : undefined;

  const renderBracketMatch = (
    match: Match,
    labelAr: string,
    labelEn: string,
    variant: 'final' | 'sf' | 'qf'
  ) => {
    const home = getTeamById(match.homeTeamId);
    const away = getTeamById(match.awayTeamId);

    const homeLabel = home
      ? match.stage === 'qf' && match.homePlaceholderAr
        ? t(match.homePlaceholderAr, match.homePlaceholderEn || home.nameEn)
        : t(home.nameAr, home.nameEn)
      : t(match.homePlaceholderAr || 'يُحدد لاحقاً', match.homePlaceholderEn || 'TBD');

    const awayLabel = away
      ? match.stage === 'qf' && match.awayPlaceholderAr
        ? t(match.awayPlaceholderAr, match.awayPlaceholderEn || away.nameEn)
        : t(away.nameAr, away.nameEn)
      : t(match.awayPlaceholderAr || 'يُحدد لاحقاً', match.awayPlaceholderEn || 'TBD');

    const containerStyle =
      variant === 'final'
        ? 'bg-surface-container border-secondary p-4'
        : variant === 'sf'
          ? 'bg-surface-container border-outline-variant p-3.5'
          : 'bg-surface-container-low border-outline-variant p-3.5';

    return (
      <button
        key={match.id}
        type="button"
        onClick={() => navigate({ name: 'match', matchId: match.id })}
        className={`w-full text-start rounded-md border flex flex-col gap-2 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer ${containerStyle}`}
      >
        {variant !== 'final' && (
          <span
            className={`font-label text-[12px] leading-[16px] font-bold ${
              variant === 'sf' ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            {t(`${labelAr} · ${match.dateAr}`, `${labelEn} · ${match.dateEn}`)}
          </span>
        )}

        <div className="flex items-center justify-between py-1.5 border-b border-outline-variant w-full">
          <span
            className={`font-title text-[16px] leading-[24px] ${
              home ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
            }`}
          >
            {homeLabel}
          </span>
          {match.status === 'finished' ? (
            <span className="font-headline text-[16px] font-bold text-primary tabular-nums">
              {match.homeScore}
            </span>
          ) : variant === 'qf' ? (
            <span className="font-label text-[12px] font-bold text-primary tabular-nums">
              {t(match.timeAr, match.timeEn)}
            </span>
          ) : (
            <span className="font-label text-[14px] font-bold text-outline tabular-nums">-</span>
          )}
        </div>

        <div className="flex items-center justify-between py-1.5 w-full">
          <span
            className={`font-title text-[16px] leading-[24px] ${
              away ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
            }`}
          >
            {awayLabel}
          </span>
          {match.status === 'finished' ? (
            <span className="font-headline text-[16px] font-bold text-primary tabular-nums">
              {match.awayScore}
            </span>
          ) : (
            <span className="font-label text-[14px] font-bold text-outline tabular-nums">-</span>
          )}
        </div>
      </button>
    );
  };

  return (
    <>
      <TopHeader
        titleAr="الأدوار الإقصائية"
        titleEn="Knockout Bracket"
        subtitleAr="ربع النهائي حتى النهائي"
        subtitleEn="Quarterfinals to Final"
        backTo={{ name: 'groups' }}
        backLabelAr="رجوع للمجموعات"
        backLabelEn="Back to Groups"
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-6">
        {/* Highlighted Champion Slot */}
        <section className="flex flex-col gap-2">
          <div className="rounded-md bg-surface-container border border-secondary p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                <Icon name="emoji_events" className="text-[24px]" />
              </div>
              <div className="flex flex-col">
                <span className="font-label text-[12px] leading-[16px] font-bold text-secondary">
                  {t('بطل دوري الحي الرمضاني', 'Tournament Champion')}
                </span>
                <span className="font-title text-[18px] leading-[26px] font-semibold text-on-surface">
                  {championTeam
                    ? t(`فريق ${championTeam.nameAr}`, championTeam.nameEn)
                    : t('يُحدد في النهائي', 'TBD in Final')}
                </span>
              </div>
            </div>
            <Icon name="workspace_premium" className="text-[24px] text-secondary" />
          </div>
        </section>

        {/* Bracket Grid (Desktop 3 columns: QF -> SF -> Final, Mobile vertical stack Final -> SF -> QF) */}
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 items-start">
          {/* Final */}
          {finalMatch && (
            <section className="w-full lg:col-span-4 lg:order-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-[20px] leading-[28px] font-bold text-secondary">
                  {t('النهائي', 'Final')}
                </h2>
                <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
                  {t(`${finalMatch.dateAr} · ${finalMatch.timeAr}`, `${finalMatch.dateEn} · ${finalMatch.timeEn}`)}
                </span>
              </div>
              {renderBracketMatch(finalMatch, 'النهائي', 'Final', 'final')}
            </section>
          )}

          {/* Semifinals */}
          <section className="w-full lg:col-span-4 lg:order-2 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-primary">
                {t('نصف النهائي', 'Semifinals')}
              </h2>
              <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
                {t('23–24 رمضان · 10:00 م', '23–24 Ramadan · 10:00 PM')}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {sfMatches.map((m, i) =>
                renderBracketMatch(
                  m,
                  `نصف النهائي ${i + 1}`,
                  `Semifinal ${i + 1}`,
                  'sf'
                )
              )}
            </div>
          </section>

          {/* Quarterfinals */}
          <section className="w-full lg:col-span-4 lg:order-1 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                {t('ربع النهائي', 'Quarterfinals')}
              </h2>
              <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
                {t('19–22 رمضان · 10:00 م', '19–22 Ramadan · 10:00 PM')}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {qfMatches.map((m, i) =>
                renderBracketMatch(
                  m,
                  `ربع النهائي ${i + 1}`,
                  `QF ${i + 1}`,
                  'qf'
                )
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
