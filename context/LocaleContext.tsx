'use client';

import React, { createContext, useContext } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { SiteSettings } from '@/lib/contentTypes';

export type Locale = 'en' | 'ar';

interface LocaleContextType {
  locale: Locale;
  isRTL: boolean;
  settings: SiteSettings;
  setLocale: (locale: Locale) => void;
  toggleLanguage: () => void;
}

const LocaleContext = createContext<LocaleContextType | null>(null);

interface LocaleProviderProps {
  locale: Locale;
  settings: SiteSettings;
  children: React.ReactNode;
}

/** The locale comes from the root layout. Changing it loads the other language's document. */
export function LocaleProvider({ locale, settings, children }: LocaleProviderProps) {
  const pathname = usePathname() || '/';
  const router = useRouter();

  const setLocale = (newLocale: Locale) => {
    if (newLocale === locale) return;

    if (newLocale === 'ar') {
      const targetPath = pathname === '/' ? '/ar' : `/ar${pathname}`;
      router.push(targetPath);
    } else {
      const targetPath = pathname.startsWith('/ar') ? pathname.replace(/^\/ar(\/|$)/, '$1') || '/' : pathname;
      router.push(targetPath);
    }
  };

  const toggleLanguage = () => {
    if (locale === 'en') {
      // Transition from English to Arabic
      const targetPath = pathname === '/' ? '/ar' : `/ar${pathname}`;
      router.push(targetPath);
    } else {
      // Transition from Arabic to English
      const targetPath = pathname.startsWith('/ar') ? pathname.replace(/^\/ar(\/|$)/, '$1') || '/' : pathname;
      router.push(targetPath);
    }
  };

  const isRTL = locale === 'ar';

  return (
    <LocaleContext.Provider value={{ locale, isRTL, settings, setLocale, toggleLanguage }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextType {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocale must be used inside LocaleProvider');
  return context;
}
