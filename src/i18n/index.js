import i18n from 'i18next'
import ICU from 'i18next-icu'
import { initReactI18next } from 'react-i18next'
import { translations } from './resources'

// English-first release. Locale resources remain available for a later rollout.
const language = 'en'
i18n
  .use(ICU)
  .use(initReactI18next)
  .init({
    resources: translations,
    lng: language,
    fallbackLng: 'en',
    supportedLngs: ['en'],
    keySeparator: false,
    interpolation: { escapeValue: false },
    returnEmptyString: false,
    showSupportNotice: false,
  })
export default i18n
