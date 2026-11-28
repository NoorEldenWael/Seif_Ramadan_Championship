import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_AWARDS,
  INITIAL_MATCHES,
  INITIAL_RECENT_CHANGES,
  INITIAL_SPONSORS,
  INITIAL_TEAMS,
} from '../data/initialTournament';
import {
  AppRoute,
  CardEvent,
  CardRow,
  CleanSheetRow,
  GoalEvent,
  GroupId,
  Language,
  Match,
  MatchStage,
  Player,
  RecentChange,
  ScorerRow,
  Sponsor,
  StandingRow,
  Team,
  TournamentAwards,
} from '../types/tournament';

const STORAGE_KEY = 'ramadan_cup_state_v1';

interface PersistedState {
  lang: Language;
  notificationsEnabled: boolean;
  isAdminAuthenticated: boolean;
  organizerName: string;
  teams: Team[];
  matches: Match[];
  sponsors: Sponsor[];
  awards: TournamentAwards;
  recentChanges: RecentChange[];
}

interface ToastMessage {
  id: number;
  textAr: string;
  textEn: string;
  variant: 'primary' | 'secondary' | 'error';
}

interface TournamentContextValue {
  lang: Language;
  toggleLang: () => void;
  t: (ar: string, en: string) => string;
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  notificationsEnabled: boolean;
  toggleNotifications: () => void;
  isAdminAuthenticated: boolean;
  organizerName: string;
  loginAdmin: (name: string, pin: string) => boolean;
  logoutAdmin: () => void;
  teams: Team[];
  matches: Match[];
  sponsors: Sponsor[];
  awards: TournamentAwards;
  recentChanges: RecentChange[];
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (textAr: string, textEn: string, variant?: 'primary' | 'secondary' | 'error') => void;
  getTeamById: (id: string | null) => Team | undefined;
  getPlayerById: (id: string | undefined) => { player: Player; team: Team } | undefined;
  getGroupStandings: (group: GroupId) => StandingRow[];
  getTopScorers: () => ScorerRow[];
  getCardStandings: () => CardRow[];
  getCleanSheets: () => CleanSheetRow[];
  saveTeam: (payload: {
    id?: string;
    nameAr: string;
    nameEn: string;
    group: GroupId;
    players: { id?: string; nameAr: string; nameEn: string; isGoalkeeper?: boolean }[];
  }) => void;
  addMatch: (payload: {
    homeTeamId: string;
    awayTeamId: string;
    stage: MatchStage;
    group?: GroupId;
    dateAr: string;
    dateEn: string;
    timeAr: string;
    timeEn: string;
  }) => void;
  saveMatchResult: (payload: {
    matchId: string;
    homeScore: number;
    awayScore: number;
    goals: GoalEvent[];
    cards: CardEvent[];
    motmPlayerId?: string;
    youtubeUrl?: string;
  }) => void;
  addSponsor: (payload: {
    nameAr: string;
    nameEn: string;
    order: number;
    logoDataUrl?: string;
  }) => void;
  updateAwards: (awards: TournamentAwards) => void;
  removeRecentChange: (id: string) => void;
  resetAllData: () => void;
}

const TournamentContext = createContext<TournamentContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.teams && parsed.matches && parsed.sponsors) {
        return {
          lang: parsed.lang === 'en' ? 'en' : 'ar',
          notificationsEnabled: Boolean(parsed.notificationsEnabled),
          isAdminAuthenticated: Boolean(parsed.isAdminAuthenticated),
          organizerName: parsed.organizerName || 'أبو فهد',
          teams: parsed.teams,
          matches: parsed.matches,
          sponsors: parsed.sponsors,
          awards: parsed.awards || INITIAL_AWARDS,
          recentChanges: parsed.recentChanges || INITIAL_RECENT_CHANGES,
        };
      }
    }
  } catch {
    // Fallback to initial seeded state
  }
  return {
    lang: 'ar',
    notificationsEnabled: false,
    isAdminAuthenticated: false,
    organizerName: 'أبو فهد',
    teams: INITIAL_TEAMS,
    matches: INITIAL_MATCHES,
    sponsors: INITIAL_SPONSORS,
    awards: INITIAL_AWARDS,
    recentChanges: INITIAL_RECENT_CHANGES,
  };
}

export function TournamentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<AppRoute>({ name: 'home' });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  }, [state.lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback(
    (textAr: string, textEn: string, variant: 'primary' | 'secondary' | 'error' = 'primary') => {
      const id = Date.now();
      setToast({ id, textAr, textEn, variant });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const toggleLang = useCallback(() => {
    setState((prev) => ({ ...prev, lang: prev.lang === 'ar' ? 'en' : 'ar' }));
  }, []);

  const t = useCallback(
    (ar: string, en: string) => (state.lang === 'ar' ? ar : en),
    [state.lang]
  );

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleNotifications = useCallback(() => {
    setState((prev) => {
      const nextVal = !prev.notificationsEnabled;
      if (nextVal) {
        showToast(
          'تم تفعيل تنبيهات نهاية المباراة ✓',
          'Match finished alerts enabled ✓',
          'primary'
        );
      } else {
        showToast(
          'تم إيقاف التنبيهات',
          'Notifications disabled',
          'secondary'
        );
      }
      return { ...prev, notificationsEnabled: nextVal };
    });
  }, [showToast]);

  const loginAdmin = useCallback(
    (name: string, pin: string) => {
      if (pin.trim() === '2026' || pin.trim().length >= 4) {
        const cleanName = name.trim() || 'أبو فهد';
        setState((prev) => ({
          ...prev,
          isAdminAuthenticated: true,
          organizerName: cleanName.split('—')[0].trim(),
        }));
        return true;
      }
      return false;
    },
    []
  );

  const logoutAdmin = useCallback(() => {
    setState((prev) => ({ ...prev, isAdminAuthenticated: false }));
    setRoute({ name: 'admin-login' });
  }, []);

  const getTeamById = useCallback(
    (id: string | null) => {
      if (!id) return undefined;
      return state.teams.find((team) => team.id === id);
    },
    [state.teams]
  );

  const getPlayerById = useCallback(
    (id: string | undefined) => {
      if (!id) return undefined;
      for (const team of state.teams) {
        const player = team.players.find((p) => p.id === id);
        if (player) return { player, team };
      }
      return undefined;
    },
    [state.teams]
  );

  const getGroupStandings = useCallback(
    (group: GroupId): StandingRow[] => {
      const groupTeams = state.teams.filter((tm) => tm.group === group);
      const map = new Map<string, StandingRow>();
      for (const team of groupTeams) {
        map.set(team.id, {
          team,
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          gf: 0,
          ga: 0,
          gd: 0,
          pts: 0,
        });
      }

      for (const m of state.matches) {
        if (m.stage !== 'group' || m.status !== 'finished') continue;
        if (!m.homeTeamId || !m.awayTeamId) continue;
        const home = map.get(m.homeTeamId);
        const away = map.get(m.awayTeamId);
        if (!home || !away) continue;

        home.played += 1;
        away.played += 1;
        home.gf += m.homeScore;
        home.ga += m.awayScore;
        away.gf += m.awayScore;
        away.ga += m.homeScore;

        if (m.homeScore > m.awayScore) {
          home.won += 1;
          home.pts += 3;
          away.lost += 1;
        } else if (m.homeScore < m.awayScore) {
          away.won += 1;
          away.pts += 3;
          home.lost += 1;
        } else {
          home.drawn += 1;
          away.drawn += 1;
          home.pts += 1;
          away.pts += 1;
        }
      }

      return Array.from(map.values())
        .map((row) => ({ ...row, gd: row.gf - row.ga }))
        .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
    },
    [state.teams, state.matches]
  );

  const getTopScorers = useCallback((): ScorerRow[] => {
    const counts = new Map<string, number>();
    for (const m of state.matches) {
      if (m.status !== 'finished') continue;
      for (const g of m.goals) {
        counts.set(g.playerId, (counts.get(g.playerId) || 0) + 1);
      }
    }

    const rows: ScorerRow[] = [];
    for (const [playerId, goals] of counts.entries()) {
      const found = getPlayerById(playerId);
      if (found) {
        rows.push({ player: found.player, team: found.team, goals });
      }
    }
    return rows.sort((a, b) => b.goals - a.goals || a.player.nameEn.localeCompare(b.player.nameEn));
  }, [state.matches, getPlayerById]);

  const getCardStandings = useCallback((): CardRow[] => {
    const counts = new Map<string, { yellow: number; red: number }>();
    for (const m of state.matches) {
      if (m.status !== 'finished') continue;
      for (const c of m.cards) {
        const cur = counts.get(c.playerId) || { yellow: 0, red: 0 };
        if (c.type === 'red') cur.red += 1;
        else cur.yellow += 1;
        counts.set(c.playerId, cur);
      }
    }

    const rows: CardRow[] = [];
    for (const [playerId, c] of counts.entries()) {
      const found = getPlayerById(playerId);
      if (found) {
        rows.push({
          player: found.player,
          team: found.team,
          yellowCards: c.yellow,
          redCards: c.red,
          suspended: c.red >= 1 || c.yellow >= 2,
        });
      }
    }
    return rows.sort(
      (a, b) =>
        Number(b.suspended) - Number(a.suspended) ||
        b.redCards - a.redCards ||
        b.yellowCards - a.yellowCards
    );
  }, [state.matches, getPlayerById]);

  const getCleanSheets = useCallback((): CleanSheetRow[] => {
    const counts = new Map<string, number>();
    for (const m of state.matches) {
      if (m.status !== 'finished') continue;
      if (m.homeTeamId && m.awayScore === 0) {
        counts.set(m.homeTeamId, (counts.get(m.homeTeamId) || 0) + 1);
      }
      if (m.awayTeamId && m.homeScore === 0) {
        counts.set(m.awayTeamId, (counts.get(m.awayTeamId) || 0) + 1);
      }
    }

    const rows: CleanSheetRow[] = [];
    for (const [teamId, cleanSheets] of counts.entries()) {
      const team = getTeamById(teamId);
      if (!team || team.players.length === 0) continue;
      const gk = team.players.find((p) => p.isGoalkeeper) || team.players[0];
      rows.push({ player: gk, team, cleanSheets });
    }
    return rows.sort((a, b) => b.cleanSheets - a.cleanSheets);
  }, [state.matches, getTeamById]);

  const saveTeam = useCallback(
    (payload: {
      id?: string;
      nameAr: string;
      nameEn: string;
      group: GroupId;
      players: { id?: string; nameAr: string; nameEn: string; isGoalkeeper?: boolean }[];
    }) => {
      setState((prev) => {
        const cleanPlayers: Player[] = payload.players
          .filter((p) => p.nameAr.trim() || p.nameEn.trim())
          .map((p, idx) => ({
            id: p.id || `p-${Date.now()}-${idx}`,
            nameAr: p.nameAr.trim() || p.nameEn.trim(),
            nameEn: p.nameEn.trim() || p.nameAr.trim(),
            isGoalkeeper: idx === 0 ? true : Boolean(p.isGoalkeeper),
          }));

        let nextTeams: Team[];
        const existing = payload.id ? prev.teams.find((t) => t.id === payload.id) : undefined;
        const teamId = existing?.id || `team-${Date.now()}`;

        if (existing) {
          nextTeams = prev.teams.map((t) =>
            t.id === existing.id
              ? {
                  ...t,
                  nameAr: payload.nameAr.trim(),
                  nameEn: payload.nameEn.trim() || payload.nameAr.trim(),
                  group: payload.group,
                  players: cleanPlayers,
                }
              : t
          );
        } else {
          const newTeam: Team = {
            id: teamId,
            nameAr: payload.nameAr.trim(),
            nameEn: payload.nameEn.trim() || payload.nameAr.trim(),
            group: payload.group,
            accent: prev.teams.length % 2 === 0 ? 'primary' : 'secondary',
            players: cleanPlayers,
          };
          nextTeams = [...prev.teams, newTeam];
        }

        const change: RecentChange = {
          id: `rc-${Date.now()}`,
          titleAr: existing
            ? `تم تحديث فريق ${payload.nameAr.trim()} (${cleanPlayers.length} لاعبين)`
            : `تمت إضافة فريق ${payload.nameAr.trim()} (${cleanPlayers.length} لاعبين)`,
          titleEn: existing
            ? `Updated team ${payload.nameEn.trim() || payload.nameAr.trim()} (${cleanPlayers.length} players)`
            : `Added team ${payload.nameEn.trim() || payload.nameAr.trim()} (${cleanPlayers.length} players)`,
          subtitleAr: `الآن · المجموعة ${payload.group === 'A' ? 'أ' : 'ب'}`,
          subtitleEn: `Just now · Group ${payload.group}`,
          actionRoute: { name: 'admin-add-team', teamId },
        };

        return {
          ...prev,
          teams: nextTeams,
          recentChanges: [change, ...prev.recentChanges],
        };
      });
      showToast('تم حفظ بيانات الفريق بنجاح', 'Team saved successfully', 'primary');
    },
    [showToast]
  );

  const addMatch = useCallback(
    (payload: {
      homeTeamId: string;
      awayTeamId: string;
      stage: MatchStage;
      group?: GroupId;
      dateAr: string;
      dateEn: string;
      timeAr: string;
      timeEn: string;
    }) => {
      setState((prev) => {
        const home = prev.teams.find((t) => t.id === payload.homeTeamId);
        const away = prev.teams.find((t) => t.id === payload.awayTeamId);
        const newId = `m-${Date.now()}`;
        const newMatch: Match = {
          id: newId,
          homeTeamId: payload.homeTeamId,
          awayTeamId: payload.awayTeamId,
          stage: payload.stage,
          group: payload.stage === 'group' ? payload.group || home?.group || 'A' : undefined,
          dateAr: payload.dateAr.trim() || '17 رمضان',
          dateEn: payload.dateEn.trim() || '17 Ramadan',
          dayTitleAr: payload.dateAr.trim() || '17 رمضان',
          dayTitleEn: payload.dateEn.trim() || '17 Ramadan',
          timeAr: payload.timeAr.trim() || '10:00 م',
          timeEn: payload.timeEn.trim() || '10:00 PM',
          pitchAr: 'ملعب الحي الرئيسي',
          pitchEn: 'Main Neighborhood Pitch',
          status: 'upcoming',
          homeScore: 0,
          awayScore: 0,
          goals: [],
          cards: [],
        };

        const change: RecentChange = {
          id: `rc-${Date.now()}`,
          titleAr: `تمت جدولة مباراة: ${home?.nameAr || ''} vs ${away?.nameAr || ''}`,
          titleEn: `Scheduled match: ${home?.nameEn || ''} vs ${away?.nameEn || ''}`,
          subtitleAr: `${newMatch.dateAr} · ${newMatch.timeAr}`,
          subtitleEn: `${newMatch.dateEn} · ${newMatch.timeEn}`,
          actionRoute: { name: 'admin-enter-result', matchId: newId },
        };

        return {
          ...prev,
          matches: [newMatch, ...prev.matches],
          recentChanges: [change, ...prev.recentChanges],
        };
      });
      showToast('تمت إضافة المباراة إلى الجدول', 'Match added to schedule', 'primary');
    },
    [showToast]
  );

  const saveMatchResult = useCallback(
    (payload: {
      matchId: string;
      homeScore: number;
      awayScore: number;
      goals: GoalEvent[];
      cards: CardEvent[];
      motmPlayerId?: string;
      youtubeUrl?: string;
    }) => {
      setState((prev) => {
        const target = prev.matches.find((m) => m.id === payload.matchId);
        if (!target) return prev;

        const home = prev.teams.find((t) => t.id === target.homeTeamId);
        const away = prev.teams.find((t) => t.id === target.awayTeamId);
        const winnerId =
          payload.homeScore > payload.awayScore
            ? target.homeTeamId
            : payload.awayScore > payload.homeScore
              ? target.awayTeamId
              : target.homeTeamId;

        let nextMatches = prev.matches.map((m) =>
          m.id === payload.matchId
            ? {
                ...m,
                status: 'finished' as const,
                homeScore: payload.homeScore,
                awayScore: payload.awayScore,
                goals: payload.goals,
                cards: payload.cards,
                motmPlayerId: payload.motmPlayerId,
                youtubeUrl: payload.youtubeUrl?.trim() || undefined,
              }
            : m
        );

        // Advance winner in Knockout Bracket
        if (target.nextBracketMatchId && target.nextBracketSide && winnerId) {
          nextMatches = nextMatches.map((m) => {
            if (m.id !== target.nextBracketMatchId) return m;
            return target.nextBracketSide === 'home'
              ? { ...m, homeTeamId: winnerId }
              : { ...m, awayTeamId: winnerId };
          });
        }

        const nextAwards =
          target.stage === 'final' && winnerId
            ? { ...prev.awards, championTeamId: winnerId }
            : prev.awards;

        const change: RecentChange = {
          id: `rc-${Date.now()}`,
          titleAr: `تم حفظ النتيجة: ${home?.nameAr || ''} ${payload.homeScore}–${payload.awayScore} ${away?.nameAr || ''}`,
          titleEn: `Result saved: ${home?.nameEn || ''} ${payload.homeScore}–${payload.awayScore} ${away?.nameEn || ''}`,
          subtitleAr: 'الآن · تم إرسال التنبيه',
          subtitleEn: 'Just now · Fans notified',
          actionRoute: { name: 'admin-enter-result', matchId: payload.matchId },
        };

        return {
          ...prev,
          matches: nextMatches,
          awards: nextAwards,
          recentChanges: [change, ...prev.recentChanges],
        };
      });

      const match = state.matches.find((m) => m.id === payload.matchId);
      const home = match?.homeTeamId ? getTeamById(match.homeTeamId) : undefined;
      const away = match?.awayTeamId ? getTeamById(match.awayTeamId) : undefined;
      showToast(
        `انتهت المباراة: ${home?.nameAr || ''} ${payload.homeScore} - ${payload.awayScore} ${away?.nameAr || ''}`,
        `Match finished: ${home?.nameEn || ''} ${payload.homeScore} - ${payload.awayScore} ${away?.nameEn || ''}`,
        'primary'
      );
    },
    [state.matches, getTeamById, showToast]
  );

  const addSponsor = useCallback(
    (payload: { nameAr: string; nameEn: string; order: number; logoDataUrl?: string }) => {
      setState((prev) => {
        const cleanAr = payload.nameAr.trim();
        const cleanEn = payload.nameEn.trim() || cleanAr;
        const icons = ['storefront', 'bakery_dining', 'local_cafe', 'fitness_center', 'local_pharmacy'];
        const newSponsor: Sponsor = {
          id: `sp-${Date.now()}`,
          nameAr: cleanAr,
          nameEn: cleanEn,
          icon: icons[prev.sponsors.length % icons.length],
          accent: prev.sponsors.length % 2 === 0 ? 'secondary' : 'primary',
          order: payload.order,
          logoDataUrl: payload.logoDataUrl,
        };
        const nextSponsors = [...prev.sponsors, newSponsor].sort((a, b) => a.order - b.order);
        const change: RecentChange = {
          id: `rc-${Date.now()}`,
          titleAr: `تمت إضافة راعي: ${cleanAr}`,
          titleEn: `Added sponsor: ${cleanEn}`,
          subtitleAr: `الآن · الترتيب ${payload.order}`,
          subtitleEn: `Just now · Order ${payload.order}`,
          modalType: 'sponsor',
        };
        return {
          ...prev,
          sponsors: nextSponsors,
          recentChanges: [change, ...prev.recentChanges],
        };
      });
      showToast('تم حفظ الراعي بنجاح', 'Sponsor saved successfully', 'primary');
    },
    [showToast]
  );

  const updateAwards = useCallback(
    (awards: TournamentAwards) => {
      setState((prev) => {
        const change: RecentChange = {
          id: `rc-${Date.now()}`,
          titleAr: 'تم اعتماد وتحديث جوائز البطولة',
          titleEn: 'Tournament awards published',
          subtitleAr: 'الآن · الصفحة الرئيسية',
          subtitleEn: 'Just now · Home screen',
          modalType: 'awards',
        };
        return {
          ...prev,
          awards,
          recentChanges: [change, ...prev.recentChanges],
        };
      });
      showToast('تم اعتماد جوائز البطولة', 'Tournament awards published', 'secondary');
    },
    [showToast]
  );

  const removeRecentChange = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      recentChanges: prev.recentChanges.filter((c) => c.id !== id),
    }));
  }, []);

  const resetAllData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      teams: INITIAL_TEAMS,
      matches: INITIAL_MATCHES,
      sponsors: INITIAL_SPONSORS,
      awards: INITIAL_AWARDS,
      recentChanges: INITIAL_RECENT_CHANGES,
    }));
    showToast('تمت استعادة البيانات الافتراضية', 'Tournament data reset to defaults', 'secondary');
  }, [showToast]);

  const value = useMemo<TournamentContextValue>(
    () => ({
      lang: state.lang,
      toggleLang,
      t,
      route,
      navigate,
      notificationsEnabled: state.notificationsEnabled,
      toggleNotifications,
      isAdminAuthenticated: state.isAdminAuthenticated,
      organizerName: state.organizerName,
      loginAdmin,
      logoutAdmin,
      teams: state.teams,
      matches: state.matches,
      sponsors: state.sponsors,
      awards: state.awards,
      recentChanges: state.recentChanges,
      toast,
      dismissToast,
      showToast,
      getTeamById,
      getPlayerById,
      getGroupStandings,
      getTopScorers,
      getCardStandings,
      getCleanSheets,
      saveTeam,
      addMatch,
      saveMatchResult,
      addSponsor,
      updateAwards,
      removeRecentChange,
      resetAllData,
    }),
    [
      state,
      toggleLang,
      t,
      route,
      navigate,
      toggleNotifications,
      loginAdmin,
      logoutAdmin,
      toast,
      dismissToast,
      showToast,
      getTeamById,
      getPlayerById,
      getGroupStandings,
      getTopScorers,
      getCardStandings,
      getCleanSheets,
      saveTeam,
      addMatch,
      saveMatchResult,
      addSponsor,
      updateAwards,
      removeRecentChange,
      resetAllData,
    ]
  );

  return <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>;
}

export function useTournament() {
  const ctx = useContext(TournamentContext);
  if (!ctx) throw new Error('useTournament must be used inside TournamentProvider');
  return ctx;
}
