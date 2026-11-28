import React from 'react';
import { Icon } from '../components/Icon';
import { MatchCard } from '../components/MatchCard';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';

export function HomePage() {
  const {
    t,
    navigate,
    notificationsEnabled,
    toggleNotifications,
    matches,
    sponsors,
    awards,
    getTeamById,
    getPlayerById,
    getTopScorers,
    getCleanSheets,
  } = useTournament();

  const upcomingMatches = matches.filter((m) => m.status === 'upcoming' && m.homeTeamId && m.awayTeamId);
  const nextMatch = upcomingMatches[0];
  const nextHome = nextMatch ? getTeamById(nextMatch.homeTeamId) : undefined;
  const nextAway = nextMatch ? getTeamById(nextMatch.awayTeamId) : undefined;

  const latestResults = matches.filter((m) => m.status === 'finished').slice(0, 2);

  const topScorers = getTopScorers();
  const topScorer = topScorers[0];

  const cleanSheets = getCleanSheets();
  const bestGk = cleanSheets[0];

  const championTeam = awards.championTeamId ? getTeamById(awards.championTeamId) : undefined;
  const overrideScorer = awards.topScorerOverride ? getPlayerById(awards.topScorerOverride) : undefined;
  const overrideGk = awards.bestGkOverride ? getPlayerById(awards.bestGkOverride) : undefined;

  const displayScorerNameAr = overrideScorer
    ? overrideScorer.player.nameAr
    : topScorer?.player.nameAr || 'عبدالله السالم';
  const displayScorerNameEn = overrideScorer
    ? overrideScorer.player.nameEn
    : topScorer?.player.nameEn || 'Abdullah Al-Salem';
  const displayScorerTeamAr = overrideScorer
    ? overrideScorer.team.nameAr
    : topScorer?.team.nameAr || 'النور';
  const displayScorerTeamEn = overrideScorer
    ? overrideScorer.team.nameEn
    : topScorer?.team.nameEn || 'Al-Noor';
  const displayScorerGoals = topScorer?.goals ?? 6;

  const displayGkNameAr = overrideGk
    ? overrideGk.player.nameAr
    : bestGk?.player.nameAr || 'فهد الحربي';
  const displayGkNameEn = overrideGk
    ? overrideGk.player.nameEn
    : bestGk?.player.nameEn || 'Fahad Al-Harbi';
  const displayGkSheets = bestGk?.cleanSheets ?? 3;

  const shortenName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length < 2) return fullName;
    return `${parts[0][0]}. ${parts.slice(1).join(' ')}`;
  };

  return (
    <>
      <TopHeader
        titleAr="دوري الحي الرمضاني"
        titleEn="Ramadan Neighborhood Cup"
        subtitleAr="النسخة السابعة · ملعب الحي"
        subtitleEn="7th Edition · Neighborhood Pitch"
        showAdminButton
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Column (Next Match + Latest Results) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Next Match Card */}
            {nextMatch && (
              <section className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                    {t('المباراة القادمة', 'Next Match')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'knockout' })}
                    className="min-h-[44px] inline-flex items-center gap-1 text-primary font-label text-[14px] font-bold hover:underline cursor-pointer"
                  >
                    <span>{t('الأدوار الإقصائية', 'Knockout Bracket')}</span>
                    <Icon name="chevron_left" className="text-[18px]" flipOnLtr />
                  </button>
                </div>

                <article className="rounded-md bg-surface-container border border-outline-variant p-4 md:p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      role="status"
                      className="inline-flex items-center px-2.5 py-1 rounded-sm bg-primary-container text-on-primary-container font-label text-[12px] leading-[16px] font-bold"
                    >
                      {nextMatch.stage === 'group'
                        ? t(
                            `قادمة · المجموعة ${nextMatch.group === 'A' ? 'أ' : 'ب'}`,
                            `Upcoming · Group ${nextMatch.group}`
                          )
                        : t('قادمة · الإقصائيات', 'Upcoming · Knockout')}
                    </span>
                    <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
                      {t(`${nextMatch.dateAr} · ${nextMatch.timeAr}`, `${nextMatch.dateEn} · ${nextMatch.timeEn}`)}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 items-center gap-2 py-2">
                    <button
                      type="button"
                      onClick={() => nextHome && navigate({ name: 'team', teamId: nextHome.id })}
                      className="flex flex-col items-center gap-2 text-center group cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary group-hover:border-primary transition-colors">
                        <Icon name="shield" className="text-[24px]" />
                      </div>
                      <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface group-hover:text-primary transition-colors">
                        {nextHome ? t(nextHome.nameAr, nextHome.nameEn) : ''}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate({ name: 'match', matchId: nextMatch.id })}
                      className="flex flex-col items-center justify-center gap-1 cursor-pointer"
                    >
                      <span className="font-display text-[28px] leading-[36px] font-bold text-primary tabular-nums">
                        10:00
                      </span>
                      <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                        {t('بعد التراويح', 'After Taraweeh')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => nextAway && navigate({ name: 'team', teamId: nextAway.id })}
                      className="flex flex-col items-center gap-2 text-center group cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-secondary group-hover:border-secondary transition-colors">
                        <Icon name="shield" className="text-[24px]" />
                      </div>
                      <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface group-hover:text-secondary transition-colors">
                        {nextAway ? t(nextAway.nameAr, nextAway.nameEn) : ''}
                      </span>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2 text-on-surface-variant">
                    <div className="flex items-center gap-1.5">
                      <Icon name="stadium" className="text-[18px] text-primary" />
                      <span className="font-body text-[14px] font-medium">
                        {t(nextMatch.pitchAr, nextMatch.pitchEn)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate({ name: 'schedule' })}
                      className="font-label text-[14px] font-bold text-primary hover:underline cursor-pointer"
                    >
                      {t('كل المباريات', 'Full Schedule')}
                    </button>
                  </div>
                </article>
              </section>
            )}

            {/* Latest Results */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                  {t('آخر النتائج', 'Latest Results')}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'schedule' })}
                  className="min-h-[44px] inline-flex items-center font-label text-[14px] font-bold text-primary hover:underline cursor-pointer"
                >
                  {t('عرض الكل', 'View All')}
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {latestResults.map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            </section>
          </div>

          {/* Secondary Column (Notifications + Top Scorer + Tournament Awards) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Enable Notifications Prompt */}
            <article className="rounded-md bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                  <Icon name="notifications_active" className="text-[20px]" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                    {t('تنبيهات نهاية المباراة', 'Match Finished Alerts')}
                  </h2>
                  <p className="font-body text-[14px] leading-[22px] font-medium text-on-surface-variant text-pretty">
                    {t(
                      'إشعار واحد فور صافرة النهاية بالنتيجة النهائية فقط.',
                      'One notification when full-time blows, showing the final score.'
                    )}
                  </p>
                </div>
              </div>

              <div className="rounded bg-surface-container px-3 py-2 border border-outline-variant flex items-center justify-between gap-2">
                <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                  {t(
                    'مثال: انتهت المباراة: النور 2 - 1 الفرسان',
                    'Preview: Match finished: Al-Noor 2 - 1 Al-Fursan'
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={toggleNotifications}
                className={`min-h-[44px] w-full px-4 py-2.5 rounded font-label inline-flex items-center justify-center gap-2 transition-colors duration-100 cursor-pointer ${
                  notificationsEnabled
                    ? 'bg-surface-container-high text-primary border border-outline-variant hover:bg-surface-container-highest'
                    : 'bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container'
                }`}
              >
                <Icon
                  name={notificationsEnabled ? 'notifications_active' : 'notifications'}
                  className="text-[18px]"
                />
                <span className="text-[14px] font-bold">
                  {notificationsEnabled
                    ? t('التنبيهات مفعّلة ✓', 'Notifications Enabled ✓')
                    : t('تفعيل التنبيهات', 'Enable Notifications')}
                </span>
              </button>
            </article>

            {/* Top Scorer Highlight */}
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                {t('هداف البطولة', 'Top Scorer')}
              </h2>
              <button
                type="button"
                onClick={() => navigate({ name: 'stats' })}
                className="w-full text-start rounded-md bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                    <Icon name="emoji_events" className="text-[22px]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-title text-[18px] leading-[26px] font-semibold text-on-surface">
                      {t(displayScorerNameAr, displayScorerNameEn)}
                    </span>
                    <span className="font-body text-[14px] leading-[22px] font-medium text-on-surface-variant">
                      {t(`فريق ${displayScorerTeamAr}`, displayScorerTeamEn)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-headline text-[24px] leading-[32px] font-bold text-secondary tabular-nums">
                    {displayScorerGoals}
                  </span>
                  <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                    {t('أهداف', 'Goals')}
                  </span>
                </div>
              </button>
            </section>

            {/* Tournament Awards */}
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                {t('جوائز البطولة', 'Tournament Awards')}
              </h2>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-md bg-surface-container-low border border-outline-variant p-3 flex flex-col items-center text-center gap-2">
                  <Icon name="workspace_premium" className="text-[24px] text-secondary" />
                  <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface">
                    {t('البطل', 'Champion')}
                  </span>
                  <span
                    className={`font-label text-[12px] leading-[16px] font-bold ${
                      championTeam ? 'text-secondary' : 'text-on-surface-variant'
                    }`}
                  >
                    {championTeam
                      ? t(championTeam.nameAr, championTeam.nameEn)
                      : t('يُحدد بالنهائي', 'TBD in Final')}
                  </span>
                </div>

                <div className="rounded-md bg-surface-container-low border border-outline-variant p-3 flex flex-col items-center text-center gap-2">
                  <Icon name="sports_soccer" className="text-[24px] text-primary" />
                  <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface">
                    {t('الهداف', 'Top Scorer')}
                  </span>
                  <span className="font-label text-[12px] leading-[16px] font-bold text-primary tabular-nums">
                    {t(
                      `${shortenName(displayScorerNameAr)} (${displayScorerGoals})`,
                      `${shortenName(displayScorerNameEn)} (${displayScorerGoals})`
                    )}
                  </span>
                </div>

                <div className="rounded-md bg-surface-container-low border border-outline-variant p-3 flex flex-col items-center text-center gap-2">
                  <Icon name="sports_handball" className="text-[24px] text-primary" />
                  <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface">
                    {t('أفضل حارس', 'Best GK')}
                  </span>
                  <span className="font-label text-[12px] leading-[16px] font-bold text-primary tabular-nums">
                    {t(
                      `${shortenName(displayGkNameAr)} (${displayGkSheets})`,
                      `${shortenName(displayGkNameEn)} (${displayGkSheets})`
                    )}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Sponsors Logo Strip */}
        <section className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
          <h2 className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant text-center">
            {t('برعاية شركاء الحي', 'Neighborhood Sponsors')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            {sponsors.map((sp) => (
              <div
                key={sp.id}
                className="rounded bg-surface-container-low border border-outline-variant px-3 py-2.5 flex items-center justify-center gap-2"
              >
                {sp.logoDataUrl ? (
                  <img
                    src={sp.logoDataUrl}
                    alt={t(sp.nameAr, sp.nameEn)}
                    className="w-5 h-5 rounded-sm object-cover shrink-0"
                  />
                ) : (
                  <Icon
                    name={sp.icon}
                    className={`text-[18px] ${
                      sp.accent === 'secondary' ? 'text-secondary' : 'text-primary'
                    }`}
                  />
                )}
                <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface truncate">
                  {t(sp.nameAr, sp.nameEn)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
