import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { useTournament } from '../context/TournamentContext';

export function OrganizerLoginPage() {
  const { lang, toggleLang, t, navigate, loginAdmin, showToast } = useTournament();
  const [organizerInput, setOrganizerInput] = useState('أبو فهد — المنظم');
  const [pin, setPin] = useState('2026');
  const [showPin, setShowPin] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim().length < 4) {
      setErrorMsg(t('الرمز السري يجب أن يكون 4 أرقام على الأقل (الافتراضي: 2026)', 'Access PIN must be at least 4 characters (default: 2026)'));
      return;
    }
    const ok = loginAdmin(organizerInput, pin);
    if (ok) {
      showToast('تم تسجيل دخول المنظم بنجاح', 'Signed in as organizer', 'primary');
      navigate({ name: 'admin-hub' });
    } else {
      setErrorMsg(t('الرمز السري غير صحيح', 'Invalid Access PIN'));
    }
  };

  return (
    <div className="min-h-screen max-w-md md:max-w-lg mx-auto bg-surface flex flex-col justify-between px-4 py-6">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          aria-label={t('العودة للتطبيق', 'Back to Fan App')}
          className="w-11 h-11 rounded bg-surface-container text-on-surface border border-outline-variant inline-flex items-center justify-center transition-colors duration-100 hover:bg-surface-container-high cursor-pointer"
        >
          <Icon name="arrow_forward" className="text-[20px]" flipOnLtr />
        </button>

        <button
          type="button"
          onClick={toggleLang}
          aria-label={t('تبديل اللغة', 'Switch Language')}
          className="min-h-[44px] px-3.5 py-2 rounded bg-surface-container-high text-on-surface border border-outline-variant font-label inline-flex items-center justify-center gap-1.5 transition-colors duration-100 hover:bg-surface-container-highest cursor-pointer"
        >
          <Icon name="translate" className="text-[18px] text-primary" />
          <span className="text-[14px] font-bold">{lang === 'ar' ? 'EN' : 'عربي'}</span>
        </button>
      </header>

      {/* Login Card */}
      <main className="my-auto py-8">
        <article className="rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
              <Icon name="admin_panel_settings" className="text-[28px]" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-[24px] leading-[32px] font-bold text-on-surface">
                {t('دخول المنظم', 'Organizer Login')}
              </h1>
              <p className="font-body text-[14px] leading-[22px] font-medium text-on-surface-variant text-pretty">
                {t(
                  'مخصص للجنة المنظمة لإدارة الفرق والنتائج فقط.',
                  'For tournament organizers to manage teams and match results.'
                )}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="org-phone"
                className="font-label text-[14px] leading-[20px] font-bold text-on-surface"
              >
                {t('رقم الجوال أو اسم المنظم', 'Phone or Organizer Name')}
              </label>
              <input
                id="org-phone"
                type="text"
                value={organizerInput}
                onChange={(e) => setOrganizerInput(e.target.value)}
                className="min-h-[48px] w-full rounded bg-surface-container-low border border-outline-variant px-4 text-[16px] text-on-surface focus:border-primary focus:ring-0"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="org-pin"
                className="font-label text-[14px] leading-[20px] font-bold text-on-surface"
              >
                {t('الرمز السري', 'Access PIN')}
              </label>
              <div className="relative flex items-center">
                <input
                  id="org-pin"
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setErrorMsg('');
                  }}
                  className="min-h-[48px] w-full rounded bg-surface-container-low border border-outline-variant px-4 pe-12 text-[16px] text-on-surface tabular-nums focus:border-primary focus:ring-0"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label={t('إظهار الرمز السري', 'Toggle PIN visibility')}
                  className="absolute end-2 w-10 h-10 rounded text-on-surface-variant hover:text-on-surface inline-flex items-center justify-center cursor-pointer"
                >
                  <Icon name={showPin ? 'visibility_off' : 'visibility'} className="text-[20px]" />
                </button>
              </div>
              {errorMsg && (
                <p className="font-label text-[12px] font-bold text-error">{errorMsg}</p>
              )}
            </div>

            <button
              type="submit"
              className="min-h-[48px] w-full mt-2 px-5 py-3 rounded bg-surface-container-highest text-primary border border-primary font-label inline-flex items-center justify-center gap-2 hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <Icon name="login" className="text-[20px]" />
              <span className="text-[14px] font-bold">
                {t('دخول لوحة الإدارة', 'Sign In to Admin')}
              </span>
            </button>
          </form>
        </article>
      </main>

      {/* Footer */}
      <footer className="text-center">
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="min-h-[44px] inline-flex items-center justify-center font-label text-[14px] font-bold text-on-surface-variant hover:text-primary cursor-pointer"
        >
          {t('العودة لصفحة الجماهير', 'Back to Fan App')}
        </button>
      </footer>
    </div>
  );
}
