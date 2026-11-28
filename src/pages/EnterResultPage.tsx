import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';
import { CardEvent, CardType, GoalEvent } from '../types/tournament';

export function EnterResultPage({ matchId }: { matchId?: string }) {
  const { matches, getTeamById, saveMatchResult, navigate, t } = useTournament();

  const selectableMatches = useMemo(
    () => matches.filter((m) => m.homeTeamId && m.awayTeamId),
    [matches]
  );

  const defaultMatch = useMemo(() => {
    if (matchId) {
      const found = selectableMatches.find((m) => m.id === matchId);
      if (found) return found;
    }
    return selectableMatches.find((m) => m.status === 'upcoming') || selectableMatches[0];
  }, [matchId, selectableMatches]);

  const [selectedMatchId, setSelectedMatchId] = useState(defaultMatch?.id || '');
  const [step, setStep] = useState<number>(1);
  const [homeScore, setHomeScore] = useState<number>(2);
  const [awayScore, setAwayScore] = useState<number>(1);
  const [goalScorerIds, setGoalScorerIds] = useState<string[]>([]);
  const [cards, setCards] = useState<{ key: string; playerId: string; type: CardType }[]>([]);
  const [motmPlayerId, setMotmPlayerId] = useState<string>('');
  const [youtubeUrl, setYoutubeUrl] = useState<string>('https://youtube.com/watch?v=ramadan-cup');

  const selectedMatch = useMemo(
    () => selectableMatches.find((m) => m.id === selectedMatchId) || selectableMatches[0],
    [selectableMatches, selectedMatchId]
  );

  const homeTeam = selectedMatch ? getTeamById(selectedMatch.homeTeamId) : undefined;
  const awayTeam = selectedMatch ? getTeamById(selectedMatch.awayTeamId) : undefined;

  const combinedPlayers = useMemo(() => {
    const list: { playerId: string; teamId: string; labelAr: string; labelEn: string }[] = [];
    if (homeTeam) {
      for (const p of homeTeam.players) {
        list.push({
          playerId: p.id,
          teamId: homeTeam.id,
          labelAr: `${homeTeam.nameAr} — ${p.nameAr}`,
          labelEn: `${homeTeam.nameEn} — ${p.nameEn}`,
        });
      }
    }
    if (awayTeam) {
      for (const p of awayTeam.players) {
        list.push({
          playerId: p.id,
          teamId: awayTeam.id,
          labelAr: `${awayTeam.nameAr} — ${p.nameAr}`,
          labelEn: `${awayTeam.nameEn} — ${p.nameEn}`,
        });
      }
    }
    return list;
  }, [homeTeam, awayTeam]);

  // Sync form defaults when selectedMatch changes
  useEffect(() => {
    if (!selectedMatch) return;
    if (selectedMatch.status === 'finished') {
      setHomeScore(selectedMatch.homeScore);
      setAwayScore(selectedMatch.awayScore);
      setGoalScorerIds(selectedMatch.goals.map((g) => g.playerId));
      setCards(
        selectedMatch.cards.map((c) => ({
          key: c.id,
          playerId: c.playerId,
          type: c.type,
        }))
      );
      setMotmPlayerId(selectedMatch.motmPlayerId || combinedPlayers[0]?.playerId || '');
      setYoutubeUrl(selectedMatch.youtubeUrl || 'https://youtube.com/watch?v=ramadan-cup');
    } else {
      setHomeScore(2);
      setAwayScore(1);
      setCards([]);
      setYoutubeUrl('https://youtube.com/watch?v=ramadan-cup');
    }
  }, [selectedMatch?.id]);

  // Ensure goalScorerIds length matches homeScore + awayScore
  useEffect(() => {
    const total = homeScore + awayScore;
    setGoalScorerIds((prev) => {
      const next = [...prev];
      const homeDefault = homeTeam?.players[1]?.id || homeTeam?.players[0]?.id || '';
      const awayDefault = awayTeam?.players[1]?.id || awayTeam?.players[0]?.id || '';
      while (next.length < total) {
        next.push(next.length < homeScore ? homeDefault : awayDefault);
      }
      return next.slice(0, total);
    });
  }, [homeScore, awayScore, homeTeam, awayTeam]);

  // Ensure motmPlayerId defaults cleanly
  useEffect(() => {
    if (!motmPlayerId && combinedPlayers.length > 0) {
      setMotmPlayerId(combinedPlayers[0].playerId);
    }
  }, [motmPlayerId, combinedPlayers]);

  const handleSave = () => {
    if (!selectedMatch) return;

    const goals: GoalEvent[] = goalScorerIds
      .map((pid, idx) => {
        const found = combinedPlayers.find((p) => p.playerId === pid);
        if (!found) return null;
        return {
          id: `g-${Date.now()}-${idx}`,
          playerId: found.playerId,
          teamId: found.teamId,
        };
      })
      .filter((x): x is GoalEvent => x !== null);

    const cardEvents: CardEvent[] = cards
      .map((c, idx) => {
        const found = combinedPlayers.find((p) => p.playerId === c.playerId);
        if (!found) return null;
        return {
          id: `c-${Date.now()}-${idx}`,
          playerId: found.playerId,
          teamId: found.teamId,
          type: c.type,
        };
      })
      .filter((x): x is CardEvent => x !== null);

    saveMatchResult({
      matchId: selectedMatch.id,
      homeScore,
      awayScore,
      goals,
      cards: cardEvents,
      motmPlayerId: motmPlayerId || undefined,
      youtubeUrl,
    });

    navigate({ name: 'admin-hub' });
  };

  const steps = [
    { num: 1, ar: '1. النتيجة', en: '1. Score' },
    { num: 2, ar: '2. الأهداف', en: '2. Goals' },
    { num: 3, ar: '3. البطاقات', en: '3. Cards' },
    { num: 4, ar: '4. الأفضل', en: '4. MOTM' },
    { num: 5, ar: '5. الفيديو', en: '5. Video' },
    { num: 6, ar: '6. الحفظ', en: '6. Save' },
  ];

  const homeName = homeTeam ? t(homeTeam.nameAr, homeTeam.nameEn) : '';
  const awayName = awayTeam ? t(awayTeam.nameAr, awayTeam.nameEn) : '';

  return (
    <>
      <TopHeader
        titleAr="إدخال نتيجة المباراة"
        titleEn="Enter Match Result"
        subtitleAr="خطوة بخطوة · تحديث فوري"
        subtitleEn="Step-by-step · Instant update"
        backTo={{ name: 'admin-hub' }}
        backLabelAr="رجوع للوحة المنظم"
        backLabelEn="Back to Admin Hub"
        showDesktopNav={false}
      />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-6">
        {/* Match Selector Dropdown */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="match-select"
            className="font-label text-[14px] leading-[20px] font-bold text-on-surface"
          >
            {t('اختر المباراة المنتهية', 'Select Finished Match')}
          </label>
          <select
            id="match-select"
            value={selectedMatch?.id || ''}
            onChange={(e) => {
              setSelectedMatchId(e.target.value);
              setStep(1);
            }}
            className="min-h-[48px] w-full rounded bg-surface-container border border-outline-variant px-4 text-[16px] text-on-surface focus:border-primary focus:ring-0"
          >
            {selectableMatches.map((m) => {
              const h = getTeamById(m.homeTeamId);
              const a = getTeamById(m.awayTeamId);
              const statusTag = m.status === 'finished' ? t(' (منتهية)', ' (Finished)') : '';
              return (
                <option key={m.id} value={m.id}>
                  {t(
                    `${h?.nameAr || ''} vs ${a?.nameAr || ''} — ${m.dateAr} (${m.timeAr})${statusTag}`,
                    `${h?.nameEn || ''} vs ${a?.nameEn || ''} — ${m.dateEn} (${m.timeEn})${statusTag}`
                  )}
                </option>
              );
            })}
          </select>
        </div>

        {/* 6-Step Stepper */}
        <nav aria-label={t('خطوات إدخال النتيجة', 'Result Entry Steps')} className="grid grid-cols-3 md:grid-cols-6 gap-1.5">
          {steps.map((s) => {
            const active = step === s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`min-h-[44px] px-2 rounded border font-label text-[12px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-surface-container-highest text-primary border-primary'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:text-on-surface'
                }`}
              >
                {t(s.ar, s.en)}
              </button>
            );
          })}
        </nav>

        {/* Step 1: Score */}
        {step === 1 && (
          <section className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-5">
            <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
              {t('النتيجة النهائية', 'Final Score')}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded bg-surface-container-low border border-outline-variant p-4 flex flex-col items-center gap-3">
                <span className="font-title text-[16px] font-semibold text-on-surface">{homeName}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setHomeScore((v) => Math.max(0, v - 1))}
                    aria-label={t('إنقاص', 'Decrease')}
                    className="w-11 h-11 rounded bg-surface-container-high text-on-surface border border-outline-variant text-[20px] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-display text-[28px] font-bold text-on-surface tabular-nums w-8 text-center">
                    {homeScore}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHomeScore((v) => v + 1)}
                    aria-label={t('زيادة', 'Increase')}
                    className="w-11 h-11 rounded bg-surface-container-high text-primary border border-primary text-[20px] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="rounded bg-surface-container-low border border-outline-variant p-4 flex flex-col items-center gap-3">
                <span className="font-title text-[16px] font-semibold text-on-surface">{awayName}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAwayScore((v) => Math.max(0, v - 1))}
                    aria-label={t('إنقاص', 'Decrease')}
                    className="w-11 h-11 rounded bg-surface-container-high text-on-surface border border-outline-variant text-[20px] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-display text-[28px] font-bold text-on-surface tabular-nums w-8 text-center">
                    {awayScore}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAwayScore((v) => v + 1)}
                    aria-label={t('زيادة', 'Increase')}
                    className="w-11 h-11 rounded bg-surface-container-high text-primary border border-primary text-[20px] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="min-h-[48px] w-full rounded bg-surface-container-highest text-primary border border-primary font-label text-[14px] font-bold hover:bg-surface-container-high cursor-pointer"
            >
              {t('التالي: الأهداف', 'Next: Goals')}
            </button>
          </section>
        )}

        {/* Step 2: Goals */}
        {step === 2 && (
          <section className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4">
            <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
              {t('مسجلو الأهداف', 'Goal Scorers')}
            </h2>

            {goalScorerIds.length === 0 ? (
              <div className="rounded bg-surface-container-low border border-outline-variant p-4 font-body text-[14px] text-on-surface-variant">
                {t('النتيجة 0 - 0 — لا توجد أهداف مسجلة.', 'Score is 0 - 0 — no goals to assign.')}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {goalScorerIds.map((pid, idx) => (
                  <div key={idx} className="flex flex-col gap-1">
                    <span className="font-label text-[12px] font-bold text-on-surface-variant tabular-nums">
                      {t(`الهدف ${idx + 1}`, `Goal ${idx + 1}`)}
                    </span>
                    <select
                      value={pid}
                      onChange={(e) => {
                        const val = e.target.value;
                        setGoalScorerIds((prev) => prev.map((x, i) => (i === idx ? val : x)));
                      }}
                      className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-4 text-[16px] text-on-surface"
                    >
                      {combinedPlayers.map((p) => (
                        <option key={p.playerId} value={p.playerId}>
                          {t(p.labelAr, p.labelEn)}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[48px] rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] font-bold cursor-pointer"
              >
                {t('السابق', 'Back')}
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="min-h-[48px] rounded bg-primary text-on-primary font-label text-[14px] font-bold cursor-pointer"
              >
                {t('التالي: البطاقات', 'Next: Cards')}
              </button>
            </div>
          </section>
        )}

        {/* Step 3: Cards */}
        {step === 3 && (
          <section className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
                {t('البطاقات الملونة', 'Yellow & Red Cards')}
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCards((prev) => [
                    ...prev,
                    {
                      key: `card-${Date.now()}`,
                      playerId: combinedPlayers[0]?.playerId || '',
                      type: 'yellow',
                    },
                  ])
                }
                className="min-h-[40px] px-3 rounded bg-surface-container-high text-primary border border-outline-variant font-label text-[13px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Icon name="add" className="text-[18px]" />
                <span>{t('إضافة بطاقة', 'Add Card')}</span>
              </button>
            </div>

            {cards.length === 0 ? (
              <div className="rounded bg-surface-container-low border border-outline-variant p-4 font-body text-[14px] text-on-surface-variant">
                {t('لا يوجد بطاقات مسجلة في هذه المباراة.', 'No cards added for this match.')}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {cards.map((card) => (
                  <div key={card.key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <select
                      value={card.playerId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCards((prev) =>
                          prev.map((c) => (c.key === card.key ? { ...c, playerId: val } : c))
                        );
                      }}
                      className="sm:col-span-6 min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
                    >
                      {combinedPlayers.map((p) => (
                        <option key={p.playerId} value={p.playerId}>
                          {t(p.labelAr, p.labelEn)}
                        </option>
                      ))}
                    </select>

                    <select
                      value={card.type}
                      onChange={(e) => {
                        const val = e.target.value as CardType;
                        setCards((prev) =>
                          prev.map((c) => (c.key === card.key ? { ...c, type: val } : c))
                        );
                      }}
                      className="sm:col-span-4 min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
                    >
                      <option value="yellow">{t('بطاقة صفراء / Yellow', 'Yellow Card')}</option>
                      <option value="red">{t('بطاقة حمراء / Red', 'Red Card')}</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setCards((prev) => prev.filter((c) => c.key !== card.key))}
                      aria-label={t('حذف البطاقة', 'Remove Card')}
                      className="sm:col-span-2 h-12 rounded bg-surface-container-high text-error border border-outline-variant inline-flex items-center justify-center hover:bg-error-container hover:text-on-error-container cursor-pointer"
                    >
                      <Icon name="delete" className="text-[20px]" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[48px] rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] font-bold cursor-pointer"
              >
                {t('السابق', 'Back')}
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="min-h-[48px] rounded bg-primary text-on-primary font-label text-[14px] font-bold cursor-pointer"
              >
                {t('التالي: رجل المباراة', 'Next: MOTM')}
              </button>
            </div>
          </section>
        )}

        {/* Step 4: MOTM */}
        {step === 4 && (
          <section className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4">
            <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
              {t('رجل المباراة', 'Man of the Match')}
            </h2>

            <select
              value={motmPlayerId}
              onChange={(e) => setMotmPlayerId(e.target.value)}
              className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-4 text-[16px] text-on-surface"
            >
              {combinedPlayers.map((p) => (
                <option key={p.playerId} value={p.playerId}>
                  {t(p.labelAr, p.labelEn)}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="min-h-[48px] rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] font-bold cursor-pointer"
              >
                {t('السابق', 'Back')}
              </button>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="min-h-[48px] rounded bg-primary text-on-primary font-label text-[14px] font-bold cursor-pointer"
              >
                {t('التالي: الفيديو', 'Next: Video')}
              </button>
            </div>
          </section>
        )}

        {/* Step 5: Video */}
        {step === 5 && (
          <section className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4">
            <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
              {t('رابط ملخص الأهداف', 'Goals YouTube Link')}
            </h2>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://youtube.com/..."
              className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-4 text-[16px] text-on-surface focus:border-primary focus:ring-0"
            />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="min-h-[48px] rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] font-bold cursor-pointer"
              >
                {t('السابق', 'Back')}
              </button>
              <button
                type="button"
                onClick={() => setStep(6)}
                className="min-h-[48px] rounded bg-primary text-on-primary font-label text-[14px] font-bold cursor-pointer"
              >
                {t('التالي: الحفظ', 'Next: Save')}
              </button>
            </div>
          </section>
        )}

        {/* Step 6: Review & Save */}
        {step === 6 && (
          <section className="rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4">
            <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
              {t('مراجعة وحفظ النتيجة', 'Review & Save')}
            </h2>

            <div className="rounded bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2">
              <span className="font-title text-[16px] font-semibold text-primary tabular-nums">
                {homeName} {homeScore} - {awayScore} {awayName}
              </span>
              <span className="font-body text-[14px] text-on-surface-variant">
                {t(
                  `سيصل إشعار واحد للجماهير: انتهت المباراة: ${homeName} ${homeScore} - ${awayScore} ${awayName}`,
                  `Fans will receive: Match finished: ${homeName} ${homeScore} - ${awayScore} ${awayName}`
                )}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(5)}
                className="min-h-[48px] rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] font-bold cursor-pointer"
              >
                {t('السابق', 'Back')}
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="min-h-[48px] px-4 rounded bg-primary text-on-primary font-label text-[14px] font-bold inline-flex items-center justify-center gap-2 hover:bg-primary-container cursor-pointer"
              >
                {t('حفظ وإرسال إشعار', 'Save & Notify Fans')}
              </button>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
