import { useLanguage } from "../i18n/LanguageProvider"
import { useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"

const balloonPalette = [
  "#F3E3AD",
  "#B9CED8",
  "#E4BBB6",
  "#C4CFB3",
  "#E2B18C",
  "#E8D2CE",
  "#C8D8DD",
  "#E9D69B",
  "#D8DCC7",
  "#D6A5A0",
]

const celebrationBalloons = Array.from({ length: 72 }, (_, index) => {
  const direction = index % 2 === 0 ? 1 : -1
  const drift = direction * (24 + ((index * 13) % 38))
  return {
    left: 2 + ((index * 37) % 96),
    color: balloonPalette[index % balloonPalette.length],
    size: 27 + ((index * 11) % 27),
    delay: ((index * 47) % 820) / 100,
    duration: 5.6 + ((index * 31) % 74) / 10,
    drift,
    sway: 5 + ((index * 7) % 9),
    swayDuration: 1.8 + ((index * 11) % 14) / 10,
  }
})

export default function BalloonCelebration({
  onComplete,
  onBalloonPop,
}: {
  onComplete: () => void
  onBalloonPop?: (balloonId: string) => void
}) {
  const { t } = useLanguage()
  const [poppedBalloons, setPoppedBalloons] = useState<Set<number>>(
    () => new Set(),
  )
  const celebrationInstanceRef = useRef(
    `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  )

  useEffect(() => {
    const timer = window.setTimeout(onComplete, 22000)
    return () => window.clearTimeout(timer)
  }, [onComplete])

  const popBalloon = (index: number) => {
    if (poppedBalloons.has(index)) return
    setPoppedBalloons((current) => new Set(current).add(index))
    onBalloonPop?.(
      `celebration-${celebrationInstanceRef.current}-${String(index)}`,
    )
  }

  return (
    <div className="balloon-celebration">
      {celebrationBalloons.map((balloon, index) => (
        <button
          type="button"
          key={index}
          className={`celebration-balloon-flight ${poppedBalloons.has(index) ? "is-popped" : ""}`}
          onClick={() => popBalloon(index)}
          aria-label={t("Estourar balão da comemoração {value0}", { value0: index + 1 })}
          tabIndex={-1}
          style={
            {
              "--balloon-left": `${balloon.left}%`,
              "--balloon-color": balloon.color,
              "--balloon-size": `${balloon.size}px`,
              "--balloon-delay": `${balloon.delay}s`,
              "--balloon-duration": `${balloon.duration}s`,
              "--balloon-drift": `${balloon.drift}px`,
              "--balloon-sway-left": `${balloon.sway * -1}px`,
              "--balloon-sway-right": `${balloon.sway}px`,
              "--balloon-sway-duration": `${balloon.swayDuration}s`,
              "--balloon-sway-delay": `${balloon.delay * -0.6}s`,
              "--balloon-string-duration": `${balloon.swayDuration * 0.82}s`,
              "--balloon-string-delay": `${balloon.delay * -0.4}s`,
            } as CSSProperties
          }
        >
          <span
            className={`celebration-balloon ${poppedBalloons.has(index) ? "is-popped" : ""}`}
          >
            <svg
              className="celebration-balloon-string"
              viewBox="0 0 30 92"
              preserveAspectRatio="none"
            >
              <path d="M15 1 C5 17 25 30 13 45 C3 58 23 70 14 91" />
            </svg>
          </span>
        </button>
      ))}
    </div>
  )
}
