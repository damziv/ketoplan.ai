module.exports = {
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hr', 'de', 'pl'],
    // Auto-detect the visitor's browser language on first visit to the root
    // and redirect to the matching locale (/de, /pl, /hr, or / for en).
    // Choice is remembered via the NEXT_LOCALE cookie.
    localeDetection: true,
  },
};
