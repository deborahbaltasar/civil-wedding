import { useEffect, useState } from "react"
import { useLanguage } from "../i18n/LanguageProvider"

export type ColorTheme = "light" | "dark"

export function useColorTheme() {
  const [theme, setTheme] = useState<ColorTheme>(() => {
    try {
      return window.localStorage.getItem("wedding-color-theme") === "dark" ? "dark" : "light"
    } catch {
      return "light"
    }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    try {
      window.localStorage.setItem("wedding-color-theme", theme)
    } catch {
      // Theme switching is still available without browser storage.
    }
  }, [theme])
  return { theme, setTheme }
}

const languages = [
  { code: "pt", flag: "🇧🇷", name: "Português" },
  { code: "en", flag: "🇺🇸", name: "English" },
  { code: "es", flag: "🇪🇸", name: "Español" },
] as const

export default function SiteControls({ theme, onThemeChange }: {
  theme: ColorTheme
  onThemeChange: (theme: ColorTheme) => void
}) {
  const { language, setLanguage, t } = useLanguage()
  const dark = theme === "dark"
  return (
    <div className="site-controls">
      <div className="language-switcher" role="group" aria-label={t("Idioma")}>
        {languages.map((option) => (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            title={option.name}
            aria-label={option.name}
            aria-pressed={language === option.code}
            onClick={() => setLanguage(option.code)}
            className="language-option"
          >
            <span aria-hidden="true">{option.flag}</span>
            <span className="language-code" aria-hidden="true">{option.code.toUpperCase()}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-label={t(dark ? "Ativar modo claro" : "Ativar modo escuro")}
        role="switch"
        aria-checked={dark}
        onClick={() => onThemeChange(dark ? "light" : "dark")}
        className="theme-control"
      >
        <span className="theme-switch-track" aria-hidden="true">
          <span className="theme-switch-symbol theme-switch-sun">☀</span>
          <span className="theme-switch-symbol theme-switch-moon">☾</span>
          <span className="theme-switch-thumb" />
        </span>
        <span className="sr-only">{t(dark ? "Modo escuro ativo" : "Modo claro ativo")}</span>
      </button>
    </div>
  )
}
