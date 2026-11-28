import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { Match } from '../types/tournament';

interface MatchCardProps {
  match: Match;
  showDateInMeta?: boolean;
}

export function MatchCard({ match, showDateInMeta = true }: MatchCardProps) {
  const { getTeamById, navigate, t } = useTournament();

  const homeTeam = getTeamById(match.homeTeamId);
  const awayTeam = getTeamById(match.awayTeamId);

  const homeName = homeTeam
    ? t(homeTeam.nameAr, homeTeam.nameEn)
    : t(match.homePlaceholderAr || 'يُحدد لاحقاً', match.homePlaceholderEn || 'TBD');
  const awayName = awayTeam
    ? t(awayTeam.nameAr, awayTeam.nameEn)
    : t(match.awayPlaceholderAr || 'يُحدد لاحقاً', match.awayPlaceholderEn || 'TBD');

  const stageLabelAr =
    match.stage === 'group'
      ? `المجموعة ${match.group === 'A' ? 'أ' : 'ب'}`
      : match.stage === 'qf'
        ? 'ربع النهائي'
        : match.stage === 'sf'
          ? 'نصف النهائي'
          : 'النهائي';

  const stageLabelEn =
    match.stage === 'group'
      ? `Group ${match.group}`
      : match.stage === 'qf'
        ? 'Quarterfinal'
        : match.stage === 'sf'
          ? 'Semifinal'
          : 'Final';

  const metaText = showDateInMeta
    ? `${t(match.dateAr, match.dateEn)} · ${t(stageLabelAr, stageLabelEn)}`
    : `${t(stageLabelAr, stageLabelEn)} · ${t(match.timeAr, match.timeEn)}`;

  const homeWon = match.status === 'finished' && match.homeScore > match.awayScore;
  const awayWon = match.status === 'finished' && match.awayScore > match.homeScore;

  return (
    <button
      type="button"
      onClick={() => navigate({ name: 'match', matchId: match.id })}
      className="w-full text-start rounded-md bg-surface-container border border-outline-variant p-4 flex flex-col gap-2.5 transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <span className="font-label text-[12px] leading-[16px] font-bold text-on-surface-variant">
          {metaText}
        </span>

        {match.status === 'finished' ? (
          <span
            role="status"
            className="inline-flex items-center px-2 py-0.5 rounded-sm bg-surface-container-high text-on-surface-variant border border-outline-variant font-label text-[12px] leading-[16px] font-bold whitespace-nowrap shrink-0"
          >
            {t('انتهت', 'Finished')}
          </span>
        ) : (
          <span
            role="status"
            className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-label text-[12px] leading-[16px] font-bold whitespace-nowrap shrink-0"
          >
            {t('قادمة', 'Upcoming')}
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 items-center gap-2 w-full">
        <span
          className={`font-title text-[16px] leading-[24px] text-on-surface truncate ${
            homeWon ? 'font-bold' : 'font-semibold'
          }`}
        >
          {homeName}
        </span>

        {match.status === 'finished' ? (
          <span
            className={`font-headline text-[20px] leading-[28px] font-bold text-center tabular-nums ${
              match.homeScore !== match.awayScore ? 'text-primary' : 'text-on-surface'
            }`}
          >
            {match.homeScore} - {match.awayScore}
          </span>
        ) : (
          <span className="font-label text-[14px] leading-[20px] font-bold text-primary text-center tabular-nums">
            {t(match.timeAr, match.timeEn)}
          </span>
        )}

        <span
          className={`font-title text-[16px] leading-[24px] text-on-surface text-end truncate ${
            awayWon ? 'font-bold' : 'font-semibold'
          }`}
        >
          {awayName}
        </span>
      </div>
    </button>
  );
}
