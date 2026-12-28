import { useLanguage } from "../i18n/LanguageProvider"
import { useEffect, useRef } from "react"
import type { CSSProperties } from "react"
import { easterEggs } from "../data/easterEggs"
import type { RewardContent, RewardCodeState } from "../data/easterEggs"

export default function RewardModal({
  reward,
  isEasterEgg,
  codeState,
  onRetryCode,
  onClose,
  preview = false,
}: {
  reward: RewardContent
  isEasterEgg: boolean
  codeState?: RewardCodeState
  onRetryCode?: () => void
  onClose: () => void
  preview?: boolean
}) {
  const { t } = useLanguage()
  const overlayRef = useRef<HTMLDivElement>(null)
  const actionButtonRef = useRef<HTMLButtonElement>(null)
  const easterEggIndex = easterEggs.findIndex(
    (item) => item.id === reward.id,
  )

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    actionButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
      if (event.key === "Tab") {
        const focusable = Array.from(
          overlayRef.current?.querySelectorAll<HTMLButtonElement>("button") ??
            [],
        ).filter((element) => !element.disabled)
        const first = focusable[0]
        const last = focusable.at(-1)

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [onClose])

  return (
    <div
      ref={overlayRef}
      className="easter-egg-preview-overlay fixed inset-0 z-[220] flex items-center justify-center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reward-modal-title"
        aria-describedby="reward-modal-message"
        className="easter-egg-preview-card gift-modal"
        style={
          {
            "--easter-accent": reward.accent,
            "--easter-tape": reward.tape,
          } as CSSProperties
        }
      >
        <span className="easter-egg-preview-tape" aria-hidden="true" />
        <button
          type="button"
          className="easter-egg-preview-close"
          onClick={onClose}
          aria-label={t("Fechar conquista")}
        >×</button>

        <span className="easter-egg-preview-kicker font-sans">
          {isEasterEgg ? t("easter egg encontrado") : t("conquista desbloqueada")}
        </span>
        <div className="easter-egg-preview-icon" aria-hidden="true">
          {reward.icon}
        </div>
        <p className="easter-egg-preview-reveal font-script">
          {isEasterEgg ? t("Tcharam! Você encontrou um easter egg!") : t("Tcharam! A generosidade foi detectada!")}
        </p>
        <h2
          id="reward-modal-title"
          className="easter-egg-preview-title font-serif"
        >
          {t(reward.title)}
        </h2>
        <span className="easter-egg-preview-divider" aria-hidden="true">
          ♡
        </span>
        <p
          id="reward-modal-message"
          className="easter-egg-preview-message font-sans"
        >
          {t(reward.message)}
        </p>
        {!preview && <div
          className={`easter-egg-reward-code font-sans is-${codeState?.status ?? "loading"}`}
          aria-live="polite"
        >
          {codeState?.status === "ready" ? (
            <>
              <span>{t("Código do mimo")}</span>
              <strong>{codeState.rewardCode}</strong>
              <small>{t("Código do visitante:")}{codeState.visitorCode}</small>
            </>
          ) : codeState?.status === "error" ? (
            <span>{t("Não conseguimos gerar seu código. Tente novamente sem fechar esta tela.")}</span>
          ) : (
            <span>{t("Preparando seu código secreto…")}</span>
          )}
        </div>}
        <button
          ref={actionButtonRef}
          type="button"
          className="easter-egg-modal-action font-script"
          aria-disabled={!preview && (!codeState || codeState.status === "loading")}
          onClick={() => {
            if (preview) {
              onClose()
              return
            }
            if (!codeState || codeState.status === "loading") return
            if (codeState.status === "error") {
              onRetryCode?.()
              return
            }
            onClose()
          }}
        >
          {preview ? t("Fechar lembrança ♡") : !codeState || codeState.status === "loading" ? t("Gerando meu código…") : codeState.status === "error" ? t("Tentar gerar meu código") : t("Já tirei meu print ♡")}
        </button>
        {isEasterEgg && (
          <div className="easter-egg-modal-dots" aria-hidden="true">
            {easterEggs.map((item, index) => (
              <span
                key={item.id}
                className={index === easterEggIndex ? "is-active" : ""}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
