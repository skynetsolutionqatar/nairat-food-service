/** Page titles read "Page name | Nairat Food", in the language of the page. */
export const TITLE_BRAND = { en: 'Nairat Food', ar: 'نيرات للأغذية' };

export const pageTitle = (name: string, locale: 'en' | 'ar') => `${name} | ${TITLE_BRAND[locale]}`;
