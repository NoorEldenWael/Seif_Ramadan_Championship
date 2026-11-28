import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';
import { MatchStage } from '../types/tournament';

export function AdminHubPage() {
  const {
    t,
    navigate,
    organizerName,
    teams,
    matches,
    sponsors,
    awards,
    recentChanges,
    addMatch,
    addSponsor,
    updateAwards,
    removeRecentChange,
    resetAllData,
    getTopScorers,
    getCleanSheets,
  } = useTournament();

  const [activeModal, setActiveModal] = useState<'match' | 'sponsor' | 'awards' | null>(null);

  // Add Match Modal State
  const [homeTeamId, setHomeTeamId] = useState(teams[0]?.id || '');
  const [awayTeamId, setAwayTeamId] = useState(teams[1]?.id || '');
  const [matchStage, setMatchStage] = useState<'group-A' | 'group-B' | 'qf' | 'sf' | 'final'>('group-A');
  const [matchDate, setMatchDate] = useState('17 رمضان');
  const [matchTime, setMatchTime] = useState('10:00 م');

  // Add Sponsor Modal State
  const [sponsorName, setSponsorName] = useState('');
  const [sponsorOrder, setSponsorOrder] = useState(sponsors.length + 1);
  const [sponsorLogo, setSponsorLogo] = useState<string | undefined>(undefined);

  // Awards Modal State
  const [championTeamId, setChampionTeamId] = useState<string>(awards.championTeamId || '');
  const [topScorerOverride, setTopScorerOverride] = useState<string>(
    awards.topScorerOverride || getTopScorers()[0]?.player.id || ''
  );
  const [bestGkOverride, setBestGkOverride] = useState<string>(
    awards.bestGkOverride || getCleanSheets()[0]?.player.id || ''
  );

  const pendingMatchesCount = matches.filter((m) => m.status === 'upcoming' && m.homeTeamId && m.awayTeamId).length;
  const scorers = getTopScorers();
  const keepers = getCleanSheets();

  const handleSaveMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeTeamId || !awayTeamId || homeTeamId === awayTeamId) return;
    let stage: MatchStage = 'group';
    let group: 'A' | 'B' | undefined = 'A';
    if (matchStage === 'group-A') {
      stage = 'group';
      group = 'A';
    } else if (matchStage === 'group-B') {
      stage = 'group';
      group = 'B';
    } else {
      stage = matchStage;
      group = undefined;
    }

    addMatch({
      homeTeamId,
      awayTeamId,
      stage,
      group,
      dateAr: matchDate,
      dateEn: matchDate.replace('رمضان', 'Ramadan'),
      timeAr: matchTime,
      timeEn: matchTime.replace('م', 'PM'),
    });
    setActiveModal(null);
  };

  const handleSponsorFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSponsorLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSponsor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsorName.trim()) return;
    addSponsor({
      nameAr: sponsorName,
      nameEn: sponsorName,
      order: sponsorOrder,
      logoDataUrl: sponsorLogo,
    });
    setSponsorName('');
    setSponsorLogo(undefined);
    setActiveModal(null);
  };

  const handleSaveAwards = (e: React.FormEvent) => {
    e.preventDefault();
    updateAwards({
      championTeamId: championTeamId || null,
      topScorerOverride: topScorerOverride || null,
      bestGkOverride: bestGkOverride || null,
    });
    setActiveModal(null);
  };

  return (
    <>
      <TopHeader
        titleAr="لوحة المنظم"
        titleEn="Admin Hub"
        subtitleAr={`أهلاً ${organizerName} · إدارة البطولة`}
        subtitleEn={`Welcome ${organizerName} · Tournament Admin`}
        subtitleAccent="primary"
        backTo={{ name: 'home' }}
        backLabelAr="العودة للتطبيق"
        backLabelEn="Back to Fan App"
        showDesktopNav={false}
        showLogoutButton
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-6">
        {/* Action Cards Grid */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
            {t('إضافة وتحديث البيانات', 'Quick Actions')}
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {/* Add Team */}
            <button
              type="button"
              onClick={() => navigate({ name: 'admin-add-team' })}
              className="text-start rounded-md bg-surface-container border border-outline-variant p-4 flex flex-col justify-between gap-4 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
            >
              <div className="w-12 h-12 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                <Icon name="group_add" className="text-[22px]" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                  {t('إضافة فريق', 'Add Team')}
                </span>
                <span className="font-label text-[12px] leading-[16px] font-bold text-primary tabular-nums">
                  {t(`${teams.length} فرق حالياً`, `${teams.length} Teams`)}
                </span>
              </div>
            </button>

            {/* Add Match */}
            <button
              type="button"
              onClick={() => setActiveModal('match')}
              className="text-start rounded-md bg-surface-container border border-outline-variant p-4 flex flex-col justify-between gap-4 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
            >
              <div className="w-12 h-12 rounded bg-surface-container-high text-primary flex items-center justify-center">
                <Icon name="event_available" className="text-[22px]" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                  {t('إضافة مباراة', 'Add Match')}
                </span>
                <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
                  {t(`${matches.length} مباراة`, `${matches.length} Matches`)}
                </span>
              </div>
            </button>

            {/* Enter Result */}
            <button
              type="button"
              onClick={() => navigate({ name: 'admin-enter-result' })}
              className="text-start rounded-md bg-surface-container border border-outline-variant p-4 flex flex-col justify-between gap-4 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
            >
              <div className="w-12 h-12 rounded bg-secondary text-on-secondary flex items-center justify-center">
                <Icon name="scoreboard" className="text-[22px]" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                  {t('إدخال نتيجة', 'Enter Result')}
                </span>
                <span className="font-label text-[12px] leading-[16px] font-bold text-secondary tabular-nums">
                  {t(`${pendingMatchesCount} بانتظار النتيجة`, `${pendingMatchesCount} Pending`)}
                </span>
              </div>
            </button>

            {/* Add Sponsor */}
            <button
              type="button"
              onClick={() => setActiveModal('sponsor')}
              className="text-start rounded-md bg-surface-container border border-outline-variant p-4 flex flex-col justify-between gap-4 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
            >
              <div className="w-12 h-12 rounded bg-surface-container-high text-primary flex items-center justify-center">
                <Icon name="storefront" className="text-[22px]" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                  {t('إضافة راعٍ', 'Add Sponsor')}
                </span>
                <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
                  {t(`${sponsors.length} رعاة`, `${sponsors.length} Sponsors`)}
                </span>
              </div>
            </button>

            {/* Announce Awards */}
            <button
              type="button"
              onClick={() => setActiveModal('awards')}
              className="text-start rounded-md bg-surface-container border border-outline-variant p-4 flex flex-col justify-between gap-4 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
            >
              <div className="w-12 h-12 rounded bg-surface-container-high text-secondary flex items-center justify-center">
                <Icon name="emoji_events" className="text-[22px]" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                  {t('إعلان الجوائز', 'Announce Awards')}
                </span>
                <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant tabular-nums">
                  {t('3 جوائز', '3 Awards')}
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* Recent Changes List */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
              {t('آخر التعديلات', 'Recent Changes')}
            </h2>
            <button
              type="button"
              onClick={resetAllData}
              className="font-label text-[12px] font-bold text-on-surface-variant hover:text-primary cursor-pointer"
            >
              {t('استعادة البيانات الافتراضية', 'Reset Sample Data')}
            </button>
          </div>

          <div className="rounded-md bg-surface-container border border-outline-variant divide-y divide-outline-variant">
            {recentChanges.length === 0 ? (
              <div className="p-6 text-center font-body text-[14px] text-on-surface-variant">
                {t('لا توجد تعديلات حديثة', 'No recent changes')}
              </div>
            ) : (
              recentChanges.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-body text-[16px] leading-[24px] font-medium text-on-surface truncate">
                      {t(item.titleAr, item.titleEn)}
                    </span>
                    <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                      {t(item.subtitleAr, item.subtitleEn)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (item.actionRoute) navigate(item.actionRoute);
                        else if (item.modalType) setActiveModal(item.modalType);
                      }}
                      aria-label={t('تعديل', 'Edit')}
                      className="w-11 h-11 rounded bg-surface-container-high text-primary inline-flex items-center justify-center hover:bg-surface-container-highest cursor-pointer"
                    >
                      <Icon name="edit" className="text-[20px]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeRecentChange(item.id)}
                      aria-label={t('حذف', 'Delete')}
                      className="w-11 h-11 rounded bg-surface-container-high text-error inline-flex items-center justify-center hover:bg-error-container hover:text-on-error-container cursor-pointer"
                    >
                      <Icon name="delete" className="text-[20px]" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Quick Modal: Add Match */}
      {activeModal === 'match' && (
        <div className="fixed inset-0 z-50 bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMatch}
            className="w-full max-w-md rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-title text-[18px] leading-[26px] font-semibold text-on-surface">
                {t('إضافة مباراة جديدة', 'Add New Match')}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label={t('إغلاق', 'Close')}
                className="w-10 h-10 rounded bg-surface-container-high text-on-surface inline-flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <select
                value={homeTeamId}
                onChange={(e) => setHomeTeamId(e.target.value)}
                aria-label={t('الفريق الأول', 'Home Team')}
                className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
              >
                {teams.map((tm) => (
                  <option key={tm.id} value={tm.id}>
                    {t(tm.nameAr, tm.nameEn)}
                  </option>
                ))}
              </select>

              <select
                value={awayTeamId}
                onChange={(e) => setAwayTeamId(e.target.value)}
                aria-label={t('الفريق الثاني', 'Away Team')}
                className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
              >
                {teams.map((tm) => (
                  <option key={tm.id} value={tm.id}>
                    {t(tm.nameAr, tm.nameEn)}
                  </option>
                ))}
              </select>

              <select
                value={matchStage}
                onChange={(e) => setMatchStage(e.target.value as typeof matchStage)}
                aria-label={t('المرحلة', 'Stage')}
                className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
              >
                <option value="group-A">{t('المجموعة أ / Group A', 'Group A')}</option>
                <option value="group-B">{t('المجموعة ب / Group B', 'Group B')}</option>
                <option value="qf">{t('ربع النهائي / Quarterfinal', 'Quarterfinal')}</option>
                <option value="sf">{t('نصف النهائي / Semifinal', 'Semifinal')}</option>
                <option value="final">{t('النهائي / Final', 'Final')}</option>
              </select>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
                  required
                />
                <input
                  type="text"
                  value={matchTime}
                  onChange={(e) => setMatchTime(e.target.value)}
                  className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
                  required
                />
              </div>

              {homeTeamId === awayTeamId && (
                <p className="font-label text-[12px] font-bold text-error">
                  {t('اختر فريقين مختلفين', 'Please select two different teams')}
                </p>
              )}

              <button
                type="submit"
                disabled={homeTeamId === awayTeamId}
                className="min-h-[48px] rounded bg-primary text-on-primary font-label text-[14px] font-bold hover:bg-primary-container disabled:opacity-50 cursor-pointer"
              >
                {t('حفظ المباراة', 'Save Match')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Modal: Add Sponsor */}
      {activeModal === 'sponsor' && (
        <div className="fixed inset-0 z-50 bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSponsor}
            className="w-full max-w-md rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-title text-[18px] leading-[26px] font-semibold text-on-surface">
                {t('إضافة راعٍ', 'Add Sponsor')}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label={t('إغلاق', 'Close')}
                className="w-10 h-10 rounded bg-surface-container-high text-on-surface inline-flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <input
                type="text"
                value={sponsorName}
                onChange={(e) => setSponsorName(e.target.value)}
                placeholder={t('اسم الراعي / Sponsor Name', 'Sponsor Name')}
                className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
                required
              />

              <label className="min-h-[64px] rounded border border-dashed border-outline-variant bg-surface-container-low flex items-center justify-center gap-2 cursor-pointer text-primary px-3">
                {sponsorLogo ? (
                  <img
                    src={sponsorLogo}
                    alt="Sponsor Logo Preview"
                    className="h-10 w-10 rounded object-cover"
                  />
                ) : (
                  <Icon name="upload_file" className="text-[22px]" />
                )}
                <span className="font-label text-[14px] font-bold">
                  {sponsorLogo
                    ? t('تم اختيار الشعار ✓', 'Logo Selected ✓')
                    : t('رفع شعار الراعي', 'Upload Sponsor Logo')}
                </span>
                <input type="file" accept="image/*" onChange={handleSponsorFile} className="hidden" />
              </label>

              <select
                value={sponsorOrder}
                onChange={(e) => setSponsorOrder(Number(e.target.value))}
                className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {t(`الترتيب: ${n}`, `Order: ${n}`)}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="min-h-[48px] rounded bg-primary text-on-primary font-label text-[14px] font-bold hover:bg-primary-container cursor-pointer"
              >
                {t('حفظ الراعي', 'Save Sponsor')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Modal: Announce Awards */}
      {activeModal === 'awards' && (
        <div className="fixed inset-0 z-50 bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAwards}
            className="w-full max-w-md rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-title text-[18px] leading-[26px] font-semibold text-on-surface">
                {t('إعلان جوائز البطولة', 'Announce Awards')}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label={t('إغلاق', 'Close')}
                className="w-10 h-10 rounded bg-surface-container-high text-on-surface inline-flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-bold text-on-surface-variant">
                  {t('البطل', 'Champion')}
                </label>
                <select
                  value={championTeamId}
                  onChange={(e) => setChampionTeamId(e.target.value)}
                  className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
                >
                  <option value="">{t('يُحدد بالنهائي', 'TBD in Final')}</option>
                  {teams.map((tm) => (
                    <option key={tm.id} value={tm.id}>
                      {t(`البطل: ${tm.nameAr}`, `Champion: ${tm.nameEn}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-bold text-on-surface-variant">
                  {t('الهداف', 'Top Scorer')}
                </label>
                <select
                  value={topScorerOverride}
                  onChange={(e) => setTopScorerOverride(e.target.value)}
                  className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
                >
                  {scorers.map((s) => (
                    <option key={s.player.id} value={s.player.id}>
                      {t(
                        `الهداف: ${s.player.nameAr} (${s.goals})`,
                        `Top Scorer: ${s.player.nameEn} (${s.goals})`
                      )}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-bold text-on-surface-variant">
                  {t('أفضل حارس', 'Best Goalkeeper')}
                </label>
                <select
                  value={bestGkOverride}
                  onChange={(e) => setBestGkOverride(e.target.value)}
                  className="min-h-[48px] rounded bg-surface-container-low border border-outline-variant px-3 text-[14px] text-on-surface"
                >
                  {keepers.map((k) => (
                    <option key={k.player.id} value={k.player.id}>
                      {t(
                        `أفضل حارس: ${k.player.nameAr} (${k.cleanSheets})`,
                        `Best GK: ${k.player.nameEn} (${k.cleanSheets})`
                      )}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="min-h-[48px] rounded bg-primary text-on-primary font-label text-[14px] font-bold hover:bg-primary-container cursor-pointer"
              >
                {t('اعتماد الجوائز', 'Publish Awards')}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
