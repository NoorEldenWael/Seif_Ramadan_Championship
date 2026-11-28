import React from 'react';
import { BottomNav } from './components/BottomNav';
import { ToastBanner } from './components/ToastBanner';
import { TournamentProvider, useTournament } from './context/TournamentContext';
import { AddTeamPage } from './pages/AddTeamPage';
import { AdminHubPage } from './pages/AdminHubPage';
import { EnterResultPage } from './pages/EnterResultPage';
import { GroupsPage } from './pages/GroupsPage';
import { HomePage } from './pages/HomePage';
import { KnockoutBracketPage } from './pages/KnockoutBracketPage';
import { MatchDetailsPage } from './pages/MatchDetailsPage';
import { OrganizerLoginPage } from './pages/OrganizerLoginPage';
import { SchedulePage } from './pages/SchedulePage';
import { StatsPage } from './pages/StatsPage';
import { TeamPage } from './pages/TeamPage';
import { TeamsPage } from './pages/TeamsPage';

function AppRouter() {
  const { route, isAdminAuthenticated } = useTournament();

  const isAdminRoute =
    route.name === 'admin-login' ||
    route.name === 'admin-hub' ||
    route.name === 'admin-add-team' ||
    route.name === 'admin-enter-result';

  const renderScreen = () => {
    switch (route.name) {
      case 'home':
        return <HomePage />;
      case 'schedule':
        return <SchedulePage />;
      case 'groups':
        return <GroupsPage />;
      case 'knockout':
        return <KnockoutBracketPage />;
      case 'stats':
        return <StatsPage />;
      case 'teams':
        return <TeamsPage />;
      case 'team':
        return <TeamPage teamId={route.teamId} />;
      case 'match':
        return <MatchDetailsPage matchId={route.matchId} />;
      case 'admin-login':
        return isAdminAuthenticated ? <AdminHubPage /> : <OrganizerLoginPage />;
      case 'admin-hub':
        return isAdminAuthenticated ? <AdminHubPage /> : <OrganizerLoginPage />;
      case 'admin-add-team':
        return isAdminAuthenticated ? (
          <AddTeamPage teamId={route.teamId} />
        ) : (
          <OrganizerLoginPage />
        );
      case 'admin-enter-result':
        return isAdminAuthenticated ? (
          <EnterResultPage matchId={route.matchId} />
        ) : (
          <OrganizerLoginPage />
        );
    }
  };

  return (
    <div
      className={`min-h-screen bg-surface text-on-surface flex flex-col ${
        isAdminRoute ? 'pb-12' : 'pb-20 md:pb-10'
      }`}
    >
      {renderScreen()}
      {!isAdminRoute && <BottomNav />}
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <TournamentProvider>
      <AppRouter />
    </TournamentProvider>
  );
}
