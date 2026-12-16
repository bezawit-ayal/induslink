import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import en from '../translations/en.js'
import am from '../translations/am.js'

const dictionaries = { en, am }
const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('bdsez-language') || 'en')

  useEffect(() => {
    localStorage.setItem('bdsez-language', language)
    document.documentElement.lang = language === 'am' ? 'am' : 'en'
  }, [language])

  const value = useMemo(() => ({
    language,
    t: dictionaries[language] || en,
    setLanguage,
    toggleLanguage: () => setLanguage((current) => (current === 'en' ? 'am' : 'en')),
  }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within LanguageProvider')
  return context
}
