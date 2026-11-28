import React from 'react';
import { Icon } from '../components/Icon';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';

export function MatchDetailsPage({ matchId }: { matchId: string }) {
  const { matches, getTeamById, getPlayerById, navigate, t, isAdminAuthenticated } = useTournament();

  const match = matches.find((m) => m.id === matchId) || matches[0];
  const homeTeam = getTeamById(match.homeTeamId);
  const awayTeam = getTeamById(match.awayTeamId);
  const motm = getPlayerById(match.motmPlayerId);

  const stageAr =
    match.stage === 'group'
      ? `المجموعة ${match.group === 'A' ? 'أ' : 'ب'}`
      : match.stage === 'qf'
        ? 'ربع النهائي'
        : match.stage === 'sf'
          ? 'نصف النهائي'
          : 'النهائي';

  const stageEn =
    match.stage === 'group'
      ? `Group ${match.group}`
      : match.stage === 'qf'
        ? 'Quarterfinal'
        : match.stage === 'sf'
          ? 'Semifinal'
          : 'Final';

  return (
    <>
      <TopHeader
        titleAr="تفاصيل المباراة"
        titleEn="Match Details"
        subtitleAr={`${match.dateAr} · ${stageAr}`}
        subtitleEn={`${match.dateEn} · ${stageEn}`}
        backTo={{ name: 'schedule' }}
        backLabelAr="رجوع للجدول"
        backLabelEn="Back to Schedule"
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-6">
        {/* Final Score Card */}
        <article className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
              {t(`${match.timeAr} · ${match.pitchAr}`, `${match.timeEn} · ${match.pitchEn}`)}
            </span>
            {match.status === 'finished' ? (
              <span
                role="status"
                className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-surface-container-high text-on-surface-variant border border-outline-variant font-label text-[12px] font-bold"
              >
                {t('انتهت', 'Finished')}
              </span>
            ) : (
              <span
                role="status"
                className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-label text-[12px] font-bold"
              >
                {t('قادمة', 'Upcoming')}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 items-center gap-2 py-2">
            <button
              type="button"
              disabled={!homeTeam}
              onClick={() => homeTeam && navigate({ name: 'team', teamId: homeTeam.id })}
              className="flex flex-col items-center gap-2 text-center group cursor-pointer disabled:cursor-default"
            >
              <div className="w-14 h-14 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary group-hover:border-primary transition-colors">
                <Icon name="shield" className="text-[28px]" />
              </div>
              <span className="font-title text-[16px] leading-[24px] font-bold text-on-surface">
                {homeTeam
                  ? t(homeTeam.nameAr, homeTeam.nameEn)
                  : t(match.homePlaceholderAr || 'يُحدد لاحقاً', match.homePlaceholderEn || 'TBD')}
              </span>
            </button>

            <div className="flex flex-col items-center justify-center">
              {match.status === 'finished' ? (
                <span className="font-display text-[28px] md:text-[36px] leading-[36px] font-bold text-primary tabular-nums">
                  {match.homeScore} - {match.awayScore}
                </span>
              ) : (
                <span className="font-display text-[24px] leading-[32px] font-bold text-primary tabular-nums">
                  {t(match.timeAr, match.timeEn)}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={!awayTeam}
              onClick={() => awayTeam && navigate({ name: 'team', teamId: awayTeam.id })}
              className="flex flex-col items-center gap-2 text-center group cursor-pointer disabled:cursor-default"
            >
              <div className="w-14 h-14 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-secondary group-hover:border-secondary transition-colors">
                <Icon name="shield" className="text-[28px]" />
              </div>
              <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                {awayTeam
                  ? t(awayTeam.nameAr, awayTeam.nameEn)
                  : t(match.awayPlaceholderAr || 'يُحدد لاحقاً', match.awayPlaceholderEn || 'TBD')}
              </span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            {match.youtubeUrl && (
              <a
                href={match.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex-1 px-5 py-2.5 rounded bg-primary text-on-primary font-label inline-flex items-center justify-center gap-2 transition-colors duration-100 hover:bg-primary-container hover:text-on-primary-container"
              >
                <Icon name="play_circle" className="text-[20px]" />
                <span className="text-[14px] font-bold">{t('شاهد الهدف', 'Watch Goal')}</span>
              </a>
            )}

            {isAdminAuthenticated && (
              <button
                type="button"
                onClick={() => navigate({ name: 'admin-enter-result', matchId: match.id })}
                className="min-h-[44px] flex-1 px-5 py-2.5 rounded bg-surface-container-high text-primary border border-primary font-label inline-flex items-center justify-center gap-2 hover:bg-surface-container-highest cursor-pointer"
              >
                <Icon name="scoreboard" className="text-[20px]" />
                <span className="text-[14px] font-bold">
                  {match.status === 'finished'
                    ? t('تعديل النتيجة', 'Edit Result')
                    : t('إدخال النتيجة', 'Enter Result')}
                </span>
              </button>
            )}
          </div>
        </article>

        {match.status === 'upcoming' ? (
          <div className="rounded-md bg-surface-container-low border border-outline-variant p-6 text-center flex flex-col items-center gap-2">
            <Icon name="schedule" className="text-[28px] text-primary" />
            <p className="font-title text-[16px] font-semibold text-on-surface">
              {t('لم تبدأ المباراة بعد', 'Match has not started yet')}
            </p>
            <p className="font-body text-[14px] text-on-surface-variant">
              {t(
                'ستظهر تفاصيل الأهداف والبطاقات ورجل المباراة فور انتهاء اللقاء.',
                'Goal scorers, cards, and Man of the Match will appear here once full-time is recorded.'
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Man of the Match */}
            {motm && (
              <section className="flex flex-col gap-3 md:col-span-2">
                <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                  {t('رجل المباراة', 'Man of the Match')}
                </h2>
                <div className="rounded-md bg-surface-container-low border border-outline-variant p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                      <Icon name="star" className="text-[22px]" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                        {t(motm.player.nameAr, motm.player.nameEn)}
                      </span>
                      <span className="font-body text-[14px] leading-[22px] font-medium text-on-surface-variant">
                        {t(
                          `${motm.team.nameAr} · اختيار المنظم`,
                          `${motm.team.nameEn} · Chosen by Organizer`
                        )}
                      </span>
                    </div>
                  </div>
                  <span
                    role="status"
                    className="inline-flex items-center px-2.5 py-1 rounded-sm bg-secondary text-on-secondary font-label text-[12px] font-bold"
                  >
                    {t('الأفضل', 'MOTM')}
                  </span>
                </div>
              </section>
            )}

            {/* Goal Scorers */}
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                {t('الهدافون', 'Goal Scorers')}
              </h2>
              {match.goals.length === 0 ? (
                <div className="rounded-md bg-surface-container border border-outline-variant p-4 font-body text-[14px] text-on-surface-variant">
                  {t('لم تسجل أهداف في هذه المباراة', 'No goals scored in this match')}
                </div>
              ) : (
                <div className="rounded-md bg-surface-container border border-outline-variant divide-y divide-outline-variant">
                  {match.goals.map((goal) => {
                    const info = getPlayerById(goal.playerId);
                    if (!info) return null;
                    return (
                      <div key={goal.id} className="p-3.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Icon name="sports_soccer" className="text-[18px] text-primary" />
                          <span className="font-body text-[16px] leading-[24px] font-medium text-on-surface">
                            {t(info.player.nameAr, info.player.nameEn)}
                          </span>
                        </div>
                        <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                          {t(info.team.nameAr, info.team.nameEn)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Yellow & Red Cards */}
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                {t('البطاقات', 'Cards')}
              </h2>
              {match.cards.length === 0 ? (
                <div className="rounded-md bg-surface-container border border-outline-variant p-4 font-body text-[14px] text-on-surface-variant">
                  {t('لا توجد بطاقات مسجلة', 'No cards recorded')}
                </div>
              ) : (
                <div className="rounded-md bg-surface-container border border-outline-variant divide-y divide-outline-variant">
                  {match.cards.map((card) => {
                    const info = getPlayerById(card.playerId);
                    if (!info) return null;
                    const isRed = card.type === 'red';
                    return (
                      <div key={card.id} className="p-3.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-3.5 h-5 rounded-sm inline-block shrink-0 ${
                              isRed ? 'bg-error' : 'bg-secondary'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="font-body text-[16px] leading-[24px] font-medium text-on-surface">
                            {t(info.player.nameAr, info.player.nameEn)}
                          </span>
                        </div>
                        <span
                          className={`font-label text-[12px] leading-[16px] font-bold ${
                            isRed ? 'text-error' : 'text-on-surface-variant'
                          }`}
                        >
                          {isRed
                            ? t(`${info.team.nameAr} · حمراء`, `${info.team.nameEn} · Red`)
                            : t(`${info.team.nameAr} · صفراء`, `${info.team.nameEn} · Yellow`)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </>
  );
}
