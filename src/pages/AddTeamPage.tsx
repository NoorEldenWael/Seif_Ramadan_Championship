import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';
import { GroupId } from '../types/tournament';

interface DraftPlayer {
  key: string;
  id?: string;
  name: string;
  isGoalkeeper?: boolean;
}

export function AddTeamPage({ teamId }: { teamId?: string }) {
  const { teams, saveTeam, navigate, t, lang } = useTournament();
  const existingTeam = teamId ? teams.find((item) => item.id === teamId) : undefined;

  const [teamName, setTeamName] = useState(
    existingTeam
      ? lang === 'ar'
        ? existingTeam.nameAr
        : existingTeam.nameEn
      : 'فريق العزم'
  );
  const [group, setGroup] = useState<GroupId>(existingTeam?.group || 'A');
  const [players, setPlayers] = useState<DraftPlayer[]>(() =>
    existingTeam
      ? existingTeam.players.map((p) => ({
          key: p.id,
          id: p.id,
          name: lang === 'ar' ? p.nameAr : p.nameEn,
          isGoalkeeper: p.isGoalkeeper,
        }))
      : [
          { key: 'draft-1', name: 'خالد السبيعي', isGoalkeeper: true },
          { key: 'draft-2', name: 'راشد الدوسري' },
          { key: 'draft-3', name: 'مازن الشهري' },
        ]
  );

  const handleAddPlayer = () => {
    setPlayers((prev) => [...prev, { key: `draft-${Date.now()}`, name: '' }]);
  };

  const handleRemovePlayer = (key: string) => {
    setPlayers((prev) => prev.filter((p) => p.key !== key));
  };

  const handleChangePlayer = (key: string, value: string) => {
    setPlayers((prev) => prev.map((p) => (p.key === key ? { ...p, name: value } : p)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    saveTeam({
      id: existingTeam?.id,
      nameAr: teamName.trim(),
      nameEn: teamName.trim(),
      group,
      players: players.map((p) => ({
        id: p.id,
        nameAr: p.name,
        nameEn: p.name,
        isGoalkeeper: p.isGoalkeeper,
      })),
    });
    navigate({ name: 'admin-hub' });
  };

  return (
    <>
      <TopHeader
        titleAr={existingTeam ? 'تعديل فريق' : 'إضافة فريق'}
        titleEn={existingTeam ? 'Edit Team' : 'Add Team'}
        subtitleAr="الاسم، المجموعة، وقائمة اللاعبين"
        subtitleEn="Team name, group & player names"
        backTo={{ name: 'admin-hub' }}
        backLabelAr="رجوع للوحة المنظم"
        backLabelEn="Back to Admin Hub"
        showDesktopNav={false}
      />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-4 md:py-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Team Name & Group */}
          <div className="rounded-md bg-surface-container border border-outline-variant p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="team-name"
                className="font-label text-[14px] leading-[20px] font-bold text-on-surface"
              >
                {t('اسم الفريق', 'Team Name')}
              </label>
              <input
                id="team-name"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder={t('مثال: فريق النصر', 'e.g. Al-Nasr')}
                className="min-h-[48px] w-full rounded bg-surface-container-low border border-outline-variant px-4 text-[16px] text-on-surface focus:border-primary focus:ring-0"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="team-group"
                className="font-label text-[14px] leading-[20px] font-bold text-on-surface"
              >
                {t('المجموعة', 'Group')}
              </label>
              <select
                id="team-group"
                value={group}
                onChange={(e) => setGroup(e.target.value as GroupId)}
                className="min-h-[48px] w-full rounded bg-surface-container-low border border-outline-variant px-4 text-[16px] text-on-surface focus:border-primary focus:ring-0"
              >
                <option value="A">{t('المجموعة أ / Group A', 'Group A')}</option>
                <option value="B">{t('المجموعة ب / Group B', 'Group B')}</option>
              </select>
            </div>
          </div>

          {/* Dynamic Player List */}
          <section className="rounded-md bg-surface-container border border-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <h2 className="font-title text-[18px] leading-[26px] font-semibold text-on-surface">
                  {t('أسماء اللاعبين', 'Player Names')}
                </h2>
                <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
                  {t('الاسم فقط بدون صور أو أرقام', 'Names only, no photos or numbers')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddPlayer}
                className="min-h-[44px] px-3.5 py-2 rounded bg-surface-container-high text-primary border border-outline-variant font-label inline-flex items-center gap-1.5 hover:bg-surface-container-highest whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Icon name="person_add" className="text-[18px]" />
                <span className="text-[14px] font-bold">{t('إضافة لاعب', 'Add Player')}</span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {players.map((player) => (
                <div key={player.key} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) => handleChangePlayer(player.key, e.target.value)}
                    placeholder={t('اسم اللاعب', 'Player Name')}
                    className="min-h-[48px] flex-1 rounded bg-surface-container-low border border-outline-variant px-4 text-[16px] text-on-surface focus:border-primary focus:ring-0"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePlayer(player.key)}
                    aria-label={t('حذف اللاعب', 'Remove Player')}
                    className="w-12 h-12 rounded bg-surface-container-high text-error border border-outline-variant inline-flex items-center justify-center shrink-0 hover:bg-error-container hover:text-on-error-container cursor-pointer"
                  >
                    <Icon name="delete" className="text-[20px]" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Submit */}
          <button
            type="submit"
            className="min-h-[48px] w-full px-5 py-3 rounded bg-surface-container-highest text-primary border border-primary font-label inline-flex items-center justify-center gap-2 hover:bg-surface-container-high cursor-pointer"
          >
            <Icon name="check_circle" className="text-[20px]" />
            <span className="text-[14px] font-bold">{t('حفظ الفريق', 'Save Team')}</span>
          </button>
        </form>
      </main>
    </>
  );
}
