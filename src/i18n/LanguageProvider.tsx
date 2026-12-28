import { createContext, useCallback, useContext, useEffect, useState } from "react"
import type { ReactNode } from "react"
import { messages } from "./messages"

export type Language = "pt" | "en" | "es"
export const languageLocales: Record<Language, string> = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-ES",
}
const storageKey = "wedding-language"
const LanguageContext = createContext<{
  language: Language
  setLanguage: (language: Language) => void
} | null>(null)

function savedLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (saved === "en" || saved === "es") return saved
  } catch {
    // Language switching also works when browser storage is unavailable.
  }
  return "pt"
}

export function translate(language: Language, source: string, values: Record<string, string | number> = {}) {
  const key = source.replace(/\s+/g, " ").trim()
  const translated = language === "pt" ? source : messages[key]?.[language] ?? source
  return translated.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match,
  )
}

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(savedLanguage)
  useEffect(() => {
    document.documentElement.lang = languageLocales[language]
    try {
      window.localStorage.setItem(storageKey, language)
    } catch {
      // Keep the selected language for this visit even without persistence.
    }
  }, [language])
  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error("LanguageProvider is required")
  const { language, setLanguage } = context
  const t = useCallback(
    (source: string, values?: Record<string, string | number>) => translate(language, source, values),
    [language],
  )
  const locale = languageLocales[language]
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "BRL" }).format(amount)
  return { language, setLanguage, locale, t, formatCurrency }
}
