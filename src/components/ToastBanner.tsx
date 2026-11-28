import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { Icon } from './Icon';

export function ToastBanner() {
  const { toast, dismissToast, t } = useTournament();

  if (!toast) return null;

  const styleMap = {
    primary: 'bg-surface-container-highest border-primary text-primary',
    secondary: 'bg-surface-container-highest border-secondary text-secondary',
    error: 'bg-error-container border-error text-on-error-container',
  }[toast.variant];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 inset-x-4 md:inset-x-auto md:end-6 z-50 md:max-w-sm mx-auto"
    >
      <div
        className={`rounded-md border px-4 py-3 shadow-lg flex items-center justify-between gap-3 ${styleMap}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon
            name={toast.variant === 'error' ? 'error' : 'notifications_active'}
            className="text-[20px] shrink-0"
          />
          <span className="font-label text-[14px] font-bold text-on-surface truncate">
            {t(toast.textAr, toast.textEn)}
          </span>
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label={t('إغلاق', 'Close')}
          className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface shrink-0 cursor-pointer"
        >
          <Icon name="close" className="text-[18px]" />
        </button>
      </div>
    </div>
  );
}
