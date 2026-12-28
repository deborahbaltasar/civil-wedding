import { useLanguage } from "./i18n/LanguageProvider"
import SiteControls, { useColorTheme } from "./components/SiteControls"
import RewardModal from "./components/RewardModal"
import { easterEggs } from "./data/easterEggs"
import type { EasterEgg } from "./data/easterEggs"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import BalloonCelebration from "./components/BalloonCelebration"
import { easterEggRankingService } from "./data/easterEggRanking"
import type { EasterEggRankingEntry } from "./data/easterEggRanking"

const podiumOrder = [2, 1, 3] as const

function formatReachedAt(value: string | null, locale: string, fallback: string) {
  if (!value || Number.isNaN(Date.parse(value))) return fallback
  return new Intl.DateTimeFormat(locale, {
    timeZone: "America/Fortaleza",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value))
}

function EggProgress({ count }: { count: number }) {
  const { t } = useLanguage()
  return (
    <span className="ranking-egg-progress" aria-label={t("{value0} de 8 encontrados", { value0: count })}>
      {Array.from({ length: 8 }, (_, index) => (
        <span
          key={index}
          className={index < count ? "is-found" : ""}
          aria-hidden="true"
        >
          {index < count ? "●" : "○"}
        </span>
      ))}
    </span>
  )
}

function PodiumPlace({
  position,
  entry,
}: {
  position: (typeof podiumOrder)[number]
  entry?: EasterEggRankingEntry
}) {
  const { t } = useLanguage()
  const medals = { 1: "🏆", 2: "🥈", 3: "🥉" }
  return (
    <article
      className={`ranking-podium-place ranking-podium-place-${position} ${entry ? "" : "is-empty"}`}
      aria-label={t("{value0}º lugar{value1}", { value0: position, value1: entry ? `: ${entry.visitorCode}` : t(", ainda disponível") })}
    >
      <span className="ranking-podium-medal" aria-hidden="true">
        {medals[position]}
      </span>
      <div className="ranking-podium-note">
        <span className="ranking-washi" aria-hidden="true" />
        <strong>{entry?.visitorCode ?? t("Aguardando")}</strong>
        <span>
          {entry ? t("{value0}/8 segredos", { value0: entry.easterEggsFound }) : t("um novo caçador")}
        </span>
      </div>
      <div className="ranking-podium-step">
        <span>{t("{value0}º", { value0: position })}</span>
      </div>
    </article>
  )
}

export default function EasterEggRanking() {
  const { t, locale } = useLanguage()
  const { theme, setTheme } = useColorTheme()
  const infoDialogRef = useRef<HTMLDialogElement>(null)
  const [infoOpen, setInfoOpen] = useState(false)

  useEffect(() => {
    if (!infoOpen) return
    const dialog = infoDialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog?.showModal()
    document.body.style.overflow = "hidden"
    return () => {
      dialog?.close()
      document.body.style.overflow = previousOverflow
    }
  }, [infoOpen])

  const [selectedEgg, setSelectedEgg] = useState<EasterEgg | null>(null)
  const closeEgg = useCallback(() => setSelectedEgg(null), [])
  const [entries, setEntries] = useState<EasterEggRankingEntry[]>([])
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  )
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [showBalloons, setShowBalloons] = useState(true)

  const loadRanking = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true)
    try {
      const ranking = await easterEggRankingService.getAll()
      setEntries(ranking)
      setStatus("ready")
    } catch {
      setStatus("error")
    } finally {
      if (!silent) setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadRanking(true)
    const refreshInterval = window.setInterval(() => {
      void loadRanking(true)
    }, 30000)
    return () => window.clearInterval(refreshInterval)
  }, [loadRanking])

  useEffect(() => {
    document.title = t("Hall dos Easter Eggs | Deborah & João")
    document.querySelector('meta[name="description"]')?.setAttribute(
      "content", t("Site do casamento civil de Deborah e João Filipe."),
    )
  }, [t])

  const completedCount = useMemo(
    () => entries.filter((entry) => entry.completedAll).length,
    [entries],
  )
  const leadingCount = entries[0]?.easterEggsFound ?? 0

  return (
    <main className="ranking-page">
      <SiteControls theme={theme} onThemeChange={setTheme} />
      <div className="ranking-page-glow ranking-page-glow-left" />
      <div className="ranking-page-glow ranking-page-glow-right" />

      <a className="ranking-back-link font-script" href="/">{t("← voltar ao convite")}</a>

      <section className="ranking-hero" aria-labelledby="ranking-title">
        <span className="ranking-secret-stamp font-sans">{t("acesso secreto")}</span>
        <div className="mt-4 mb-6">
          <button
            type="button"
            className="ranking-info-button font-script px-5 py-2 text-xl cursor-pointer"
            aria-haspopup="dialog"
            onClick={() => setInfoOpen(true)}
          >
            {t("O que é isso?")}
          </button>
        </div>
        <p className="ranking-eyebrow font-serif">{t("caçadores de segredos")}</p>
        <h1 id="ranking-title" className="font-serif">{t("Hall dos Easter Eggs")}</h1>
        <ul className="ranking-egg-pins" aria-label={t("Os oito easter eggs")}>
          {easterEggs.map((easterEgg, index) => (
            <li key={easterEgg.id}>
              <button
                type="button"
                className="ranking-egg-pin"
                onClick={() => setSelectedEgg(easterEgg)}
                aria-haspopup="dialog"
                style={
                  {
                    "--ranking-pin-accent": easterEgg.accent,
                    "--ranking-pin-index": index,
                  } as CSSProperties
                }
                aria-label={t(easterEgg.title)}
              >
                <span aria-hidden="true">{easterEgg.icon}</span>
                <small className="font-script" aria-hidden="true">
                  {t(easterEgg.title)}
                </small>
              </button>
            </li>
          ))}
        </ul>
        <div className="ranking-doodle" aria-hidden="true">
          <span>✦</span>
          <span>♡</span>
          <span>✦</span>
        </div>
      </section>

      {status === "loading" && (
        <section className="ranking-loading" aria-live="polite">
          <span className="ranking-loading-egg" aria-hidden="true">
            ◌
          </span>
          <p className="font-script">{t("Revelando os caçadores...")}</p>
        </section>
      )}

      {status === "error" && (
        <section className="ranking-error" role="alert">
          <span aria-hidden="true">☁</span>
          <h2 className="font-serif">{t("O segredo escapou por um instante")}</h2>
          <p className="font-sans">{t("Não conseguimos buscar o ranking. Tente revelar novamente.")}</p>
          <button
            type="button"
            className="font-script"
            onClick={() => void loadRanking()}
          >
            {t("Tentar de novo")}
          </button>
        </section>
      )}

      {status === "ready" && (
        <>
          <section className="ranking-stats" aria-label={t("Resumo do ranking")}>
            <div>
              <strong>{entries.length}</strong>
              <span>{t("caçadores")}</span>
            </div>
            <div>
              <strong>{completedCount}</strong>
              <span>{t("completaram os 8")}</span>
            </div>
            <div>
              <strong>{leadingCount}/8</strong>
              <span>{t("pontuação líder")}</span>
            </div>
          </section>

          <section className="ranking-podium-section" aria-labelledby="podium-title">
            <div className="ranking-section-heading">
              <span aria-hidden="true">✦</span>
              <h2 id="podium-title" className="font-script">{t("Nosso pódio secreto")}</h2>
              <span aria-hidden="true">✦</span>
            </div>
            <div className="ranking-podium">
              {podiumOrder.map((position) => (
                <PodiumPlace
                  key={position}
                  position={position}
                  entry={entries[position - 1]}
                />
              ))}
            </div>
          </section>

          <section className="ranking-board" aria-labelledby="board-title">
            <span className="ranking-board-tape" aria-hidden="true" />
            <div className="ranking-board-heading">
              <div>
                <p className="font-sans">{t("classificação completa")}</p>
                <h2 id="board-title" className="font-serif">{t("Ranking dos curiosos")}</h2>
              </div>
              <button
                type="button"
                onClick={() => void loadRanking()}
                disabled={isRefreshing}
                className="ranking-refresh font-script"
              >
                <span aria-hidden="true">↻</span>
                {isRefreshing ? t("Atualizando...") : t("Atualizar")}
              </button>
            </div>

            {entries.length === 0 ? (
              <div className="ranking-empty">
                <span aria-hidden="true">🥚</span>
                <h3 className="font-serif">{t("O pódio ainda está vazio")}</h3>
                <p className="font-script">{t("O primeiro segredo está esperando para ser encontrado.")}</p>
              </div>
            ) : (
              <ol className="ranking-list">
                {entries.map((entry, index) => (
                  <li
                    key={entry.visitorCode}
                    className={`ranking-row ${entry.position <= 3 ? "is-top-three" : ""}`}
                    style={{ "--ranking-row-index": index } as CSSProperties}
                  >
                    <span className="ranking-position">
                      {entry.position <= 3 ? ["🏆", "🥈", "🥉"][entry.position - 1] : t("{value0}º", { value0: entry.position })}
                    </span>
                    <div className="ranking-person">
                      <strong className="font-serif">{entry.visitorCode}</strong>
                      <span className="font-sans">
                        {t("{count} segredos em {date}", {
                          count: entry.easterEggsFound,
                          date: formatReachedAt(entry.reachedAt, locale, t("Horário indisponível")),
                        })}
                      </span>
                    </div>
                    <EggProgress count={entry.easterEggsFound} />
                    <strong className="ranking-score font-script">
                      {entry.easterEggsFound}/8
                    </strong>
                  </li>
                ))}
              </ol>
            )}

            <p className="ranking-footnote font-sans">{t("Em caso de empate, fica na frente quem atingiu a pontuação mais cedo. A conquista “Amigo(a) Rico(a)” não entra nesta contagem.")}</p>
          </section>
        </>
      )}

      <footer className="ranking-footer">
        <span aria-hidden="true">♡</span>
        <p className="font-script">{t("Deborah & João")}</p>
        <small className="font-sans">{t("um segredo só para os mais curiosos")}</small>
      </footer>

      <dialog
        ref={infoDialogRef}
        className="wedding-album-dialog p-6 sm:p-10 text-center"
        aria-labelledby="ranking-info-title"
        aria-describedby="ranking-info-description"
        onClose={() => setInfoOpen(false)}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return
          const bounds = event.currentTarget.getBoundingClientRect()
          if (event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) {
            setInfoOpen(false)
          }
        }}
      >
        <button
          type="button"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center text-2xl cursor-pointer"
          aria-label={t("Fechar explicação")}
          onClick={() => setInfoOpen(false)}
        >×</button>
        <h2 id="ranking-info-title" className="font-script text-3xl mt-4">{t("O que é isso?")}</h2>
        <p id="ranking-info-description" className="font-serif mt-5 text-base leading-relaxed">{t("Para quem não sabe, a noiva adora um easter egg e ama dar lembrancinhas! Por isso, espalhou surpresinhas pelo site para o casamento civil. Quem encontrou os segredos pôde ganhar uns mimos no grande dia. Quem viu, viu! Quem não viu pode dar uma curiada agora, clicando nos ícones aqui embaixo… mas os mimos ficaram só na lembrança. :(")}<span className="font-script block mt-4 text-2xl">{t("Quem sabe até uma próxima… 😉")}</span>
        </p>
      </dialog>

      {selectedEgg && (
        <RewardModal
          reward={selectedEgg}
          isEasterEgg
          preview
          onClose={closeEgg}
        />
      )}

      {showBalloons && (
        <BalloonCelebration
          onComplete={() => setShowBalloons(false)}
          onBalloonPop={() => {}}
        />
      )}
    </main>
  )
}
