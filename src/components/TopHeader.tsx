import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { AppRoute } from '../types/tournament';
import { Icon } from './Icon';

interface TopHeaderProps {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  backTo?: AppRoute;
  backLabelAr?: string;
  backLabelEn?: string;
  showAdminButton?: boolean;
  showLogoutButton?: boolean;
  showDesktopNav?: boolean;
  subtitleAccent?: 'primary' | 'muted';
}

export function TopHeader({
  titleAr,
  titleEn,
  subtitleAr,
  subtitleEn,
  backTo,
  backLabelAr,
  backLabelEn,
  showAdminButton = false,
  showLogoutButton = false,
  showDesktopNav = true,
  subtitleAccent = 'muted',
}: TopHeaderProps) {
  const { lang, toggleLang, t, route, navigate, isAdminAuthenticated, logoutAdmin } =
    useTournament();

  const navItems: { id: AppRoute['name']; labelAr: string; labelEn: string }[] = [
    { id: 'home', labelAr: 'الرئيسية', labelEn: 'Home' },
    { id: 'schedule', labelAr: 'المباريات', labelEn: 'Schedule' },
    { id: 'groups', labelAr: 'المجموعات', labelEn: 'Groups' },
    { id: 'stats', labelAr: 'الإحصائيات', labelEn: 'Stats' },
    { id: 'teams', labelAr: 'الفرق', labelEn: 'Teams' },
  ];

  const activeNavId =
    route.name === 'knockout'
      ? 'groups'
      : route.name === 'match'
        ? 'schedule'
        : route.name === 'team'
          ? 'teams'
          : route.name;

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand or Contextual Back */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          {backTo ? (
            <button
              type="button"
              onClick={() => navigate(backTo)}
              aria-label={t(backLabelAr || 'رجوع', backLabelEn || 'Back')}
              className="w-11 h-11 rounded bg-surface-container text-on-surface border border-outline-variant inline-flex items-center justify-center transition-colors duration-100 hover:bg-surface-container-high shrink-0 cursor-pointer"
            >
              <Icon name="arrow_forward" className="text-[20px]" flipOnLtr />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 cursor-pointer transition-transform duration-100 active:scale-95"
              aria-label={t('دوري الحي الرمضاني', 'Ramadan Neighborhood Cup')}
            >
              <Icon name="sports_soccer" className="text-[22px]" />
            </button>
          )}

          <div className="min-w-0">
            <h1 className="font-title text-[16px] leading-[22px] font-semibold text-on-surface truncate whitespace-nowrap">
              {t(titleAr, titleEn)}
            </h1>
            <p
              className={`font-label text-[12px] leading-[16px] font-bold truncate whitespace-nowrap ${
                subtitleAccent === 'primary' ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              {t(subtitleAr, subtitleEn)}
            </p>
          </div>
        </div>

        {/* Zone 2: Desktop Single-Line Nav Links */}
        {showDesktopNav && (
          <nav
            aria-label={t('التنقل الرئيسي', 'Main Navigation')}
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate({ name: item.id } as AppRoute)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[40px] px-1 py-1 whitespace-nowrap shrink-0 font-label text-[14px] font-bold transition-colors duration-100 border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-primary border-primary'
                      : 'text-on-surface-variant border-transparent hover:text-on-surface'
                  }`}
                >
                  {t(item.labelAr, item.labelEn)}
                </button>
              );
            })}
          </nav>
        )}

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {showAdminButton && (
            <button
              type="button"
              onClick={() =>
                navigate({ name: isAdminAuthenticated ? 'admin-hub' : 'admin-login' })
              }
              aria-label={t('دخول الإدارة', 'Admin Portal')}
              title={t('الإدارة / Admin', 'Admin Portal')}
              className="w-11 h-11 rounded bg-surface-container text-on-surface border border-outline-variant inline-flex items-center justify-center transition-colors duration-100 hover:bg-surface-container-high hover:text-primary cursor-pointer"
            >
              <Icon name="admin_panel_settings" className="text-[20px]" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleLang}
            aria-label={t('تبديل اللغة إلى الإنجليزية', 'Switch language to Arabic')}
            className="min-h-[44px] px-3.5 py-2 rounded bg-surface-container-high text-on-surface border border-outline-variant font-label inline-flex items-center justify-center gap-1.5 transition-colors duration-100 hover:bg-surface-container-highest whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Icon name="translate" className="text-[18px] text-primary" />
            <span className="text-[14px] font-bold">{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          {showLogoutButton && (
            <button
              type="button"
              onClick={logoutAdmin}
              aria-label={t('تسجيل الخروج', 'Sign Out')}
              title={t('تسجيل الخروج', 'Sign Out')}
              className="w-11 h-11 rounded bg-surface-container text-on-surface-variant border border-outline-variant inline-flex items-center justify-center transition-colors duration-100 hover:bg-surface-container-high hover:text-error cursor-pointer"
            >
              <Icon name="logout" className="text-[20px]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
