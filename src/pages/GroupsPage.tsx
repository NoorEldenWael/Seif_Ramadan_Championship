import React from 'react';
import { Icon } from '../components/Icon';
import { TopHeader } from '../components/TopHeader';
import { useTournament } from '../context/TournamentContext';
import { GroupId } from '../types/tournament';

export function GroupsPage() {
  const { getGroupStandings, teams, navigate, t } = useTournament();

  const groupA = getGroupStandings('A');
  const groupB = getGroupStandings('B');

  const renderTable = (groupId: GroupId, rows: ReturnType<typeof getGroupStandings>) => (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-[20px] leading-[28px] font-bold text-on-surface">
          {groupId === 'A' ? t('المجموعة أ', 'Group A') : t('المجموعة ب', 'Group B')}
        </h2>
        <span className="font-label text-[12px] leading-[16px] font-bold text-primary">
          {t('الأول والثاني: تأهل مباشر', 'Top 2: Seeded')}
        </span>
      </div>

      <div className="w-full rounded-md bg-surface-container border border-outline-variant overflow-x-auto">
        <table className="w-full text-start border-collapse">
          <thead className="bg-surface-container-high border-b border-outline-variant">
            <tr>
              <th scope="col" className="py-2.5 px-2.5 text-start font-label text-[12px] font-bold text-on-surface-variant">
                {t('الفريق', 'Team')}
              </th>
              <th scope="col" className="py-2.5 px-1.5 text-center font-label text-[12px] font-bold text-on-surface-variant">
                {t('ل', 'P')}
              </th>
              <th scope="col" className="py-2.5 px-1.5 text-center font-label text-[12px] font-bold text-on-surface-variant">
                {t('ف', 'W')}
              </th>
              <th scope="col" className="py-2.5 px-1.5 text-center font-label text-[12px] font-bold text-on-surface-variant">
                {t('ت', 'D')}
              </th>
              <th scope="col" className="py-2.5 px-1.5 text-center font-label text-[12px] font-bold text-on-surface-variant">
                {t('خ', 'L')}
              </th>
              <th scope="col" className="py-2.5 px-1.5 text-center font-label text-[12px] font-bold text-on-surface-variant">
                {t('له', 'GF')}
              </th>
              <th scope="col" className="py-2.5 px-1.5 text-center font-label text-[12px] font-bold text-on-surface-variant">
                {t('ع', 'GA')}
              </th>
              <th scope="col" className="py-2.5 px-1.5 text-center font-label text-[12px] font-bold text-on-surface-variant">
                {t('+/-', 'GD')}
              </th>
              <th scope="col" className="py-2.5 px-2 text-center font-label text-[12px] font-bold text-primary">
                {t('ن', 'Pts')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant tabular-nums">
            {rows.map((row, index) => {
              const qualified = index < 2;
              return (
                <tr
                  key={row.team.id}
                  onClick={() => navigate({ name: 'team', teamId: row.team.id })}
                  className={`cursor-pointer transition-colors hover:bg-surface-container-high ${
                    qualified ? 'bg-surface-container-low' : ''
                  }`}
                >
                  <td className="py-3 px-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-label text-[12px] w-4 text-center font-bold ${
                          qualified ? 'text-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span
                        className={`font-body text-[14px] leading-[22px] text-on-surface ${
                          qualified ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {t(row.team.nameAr, row.team.nameEn)}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-1.5 text-center text-[14px] text-on-surface-variant">{row.played}</td>
                  <td className="py-3 px-1.5 text-center text-[14px] text-on-surface-variant">{row.won}</td>
                  <td className="py-3 px-1.5 text-center text-[14px] text-on-surface-variant">{row.drawn}</td>
                  <td className="py-3 px-1.5 text-center text-[14px] text-on-surface-variant">{row.lost}</td>
                  <td className="py-3 px-1.5 text-center text-[14px] text-on-surface-variant">{row.gf}</td>
                  <td className="py-3 px-1.5 text-center text-[14px] text-on-surface-variant">{row.ga}</td>
                  <td
                    className={`py-3 px-1.5 text-center text-[14px] ${
                      row.gd > 0 ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {row.gd > 0 ? `+${row.gd}` : row.gd}
                  </td>
                  <td
                    className={`py-3 px-2 text-center font-label text-[14px] font-bold ${
                      qualified ? 'text-primary' : 'text-on-surface'
                    }`}
                  >
                    {row.pts}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <>
      <TopHeader
        titleAr="ترتيب المجموعات"
        titleEn="Group Standings"
        subtitleAr={`${teams.length} فرق · مجموعتان`}
        subtitleEn={`${teams.length} Teams · 2 Groups`}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-4 md:py-6 flex flex-col gap-6">
        {/* Quick Link to Knockout Bracket */}
        <button
          type="button"
          onClick={() => navigate({ name: 'knockout' })}
          className="min-h-[48px] w-full rounded-md bg-surface-container border border-outline-variant px-4 py-3 flex items-center justify-between gap-2 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Icon name="account_tree" className="text-[20px] text-secondary" />
            <span className="font-title text-[16px] font-semibold text-on-surface">
              {t('عرض شجرة الأدوار الإقصائية', 'View Knockout Bracket')}
            </span>
          </div>
          <Icon name="chevron_left" className="text-[18px] text-primary" flipOnLtr />
        </button>

        {/* Groups A & B */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {renderTable('A', groupA)}
          {renderTable('B', groupB)}
        </div>
      </main>
    </>
  );
}
