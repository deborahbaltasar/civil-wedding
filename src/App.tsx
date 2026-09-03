import { useState, useEffect, useRef, useCallback } from "react"
import type { RefObject, ReactNode, CSSProperties } from "react"
import { siteConfig } from "./data/siteConfig"
import { defaultGifts, giftService } from "./data/gifts"
import type { Gift, PixCheckout, PixPaymentStatus } from "./data/gifts"
import { giftStores } from "./data/giftStores"
import { rewardTrackingService, trackedRewardIds } from "./data/rewards"
import type {
  RewardRegistration,
  TrackedRewardId,
} from "./data/rewards"

// ─── Scroll reveal hook ───────────────────────────────────────────────────────

function useInView(ref: RefObject<Element | null>, threshold = 0.12) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, threshold])
  return inView
}

function Reveal({
  children,
  className = "",
  style,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? "in-view" : ""} ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}

// ─── Botanical SVG elements ───────────────────────────────────────────────────

function Gypsophila({
  className = "",
  style,
}: {
  className?: string
  style?: CSSProperties
}) {
  const blooms = [
    [32, 38, 0.9, -12],
    [21, 29, 0.65, 15],
    [43, 25, 0.72, -5],
    [53, 42, 0.62, 18],
    [24, 57, 0.55, -20],
    [61, 60, 0.78, 8],
    [75, 38, 0.58, -8],
    [87, 27, 0.7, 12],
    [98, 45, 0.88, -16],
    [111, 34, 0.57, 5],
    [117, 58, 0.7, 20],
    [88, 70, 0.6, -8],
    [50, 78, 0.52, 10],
    [106, 81, 0.5, -12],
  ] as const

  return (
    <svg
      viewBox="0 0 140 210"
      fill="none"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <g stroke="#9CA58B" strokeLinecap="round" opacity={0.82}>
        <path
          d="M70 205C69 170 65 137 55 107 47 83 39 62 32 39"
          strokeWidth="1.35"
        />
        <path
          d="M70 205C74 164 78 132 91 99 99 78 103 59 99 45"
          strokeWidth="1.15"
        />
        <path d="M62 132C51 111 38 91 24 72" strokeWidth="0.9" />
        <path d="M57 108C46 88 37 72 24 57" strokeWidth="0.8" />
        <path d="M49 88C43 68 39 50 32 38" strokeWidth="0.75" />
        <path d="M74 145C84 121 95 101 106 82" strokeWidth="0.9" />
        <path d="M81 122C94 101 108 79 118 59" strokeWidth="0.8" />
        <path d="M90 101C91 78 94 59 98 45" strokeWidth="0.75" />
        <path d="M99 84C93 66 84 48 76 38" strokeWidth="0.65" />
      </g>
      <g fill="#AAB198" opacity={0.64}>
        <ellipse
          cx="60"
          cy="135"
          rx="2.4"
          ry="7"
          transform="rotate(-42 60 135)"
        />
        <ellipse
          cx="72"
          cy="151"
          rx="2.2"
          ry="6.5"
          transform="rotate(34 72 151)"
        />
        <ellipse
          cx="49"
          cy="104"
          rx="2"
          ry="5.8"
          transform="rotate(-48 49 104)"
        />
        <ellipse
          cx="83"
          cy="119"
          rx="2"
          ry="5.5"
          transform="rotate(44 83 119)"
        />
        <ellipse
          cx="42"
          cy="82"
          rx="1.8"
          ry="5"
          transform="rotate(-55 42 82)"
        />
        <ellipse
          cx="97"
          cy="97"
          rx="1.8"
          ry="5.2"
          transform="rotate(52 97 97)"
        />
      </g>
      {blooms.map(([x, y, scale, rotate], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
          opacity={0.88 - (i % 3) * 0.08}
        >
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cx="0"
              cy="-4.2"
              rx="3"
              ry="4.8"
              transform={`rotate(${angle})`}
              fill={i % 5 === 0 ? "#F1E4DF" : "#F7F3E9"}
              stroke="#D8D0C1"
              strokeWidth="0.35"
            />
          ))}
          <circle r="1.55" fill={i % 4 === 0 ? "#D3B98D" : "#C8BCA3"} />
          <circle r="0.55" fill="#8F846F" opacity="0.75" />
        </g>
      ))}
    </svg>
  )
}

function DriedBranch({
  className = "",
  style,
}: {
  className?: string
  style?: CSSProperties
}) {
  const leaves = [
    [47, 139, -52, 8],
    [57, 126, 48, 7],
    [39, 112, -58, 7],
    [61, 99, 52, 7],
    [31, 86, -62, 6.5],
    [65, 73, 58, 6.5],
    [27, 61, -68, 6],
    [61, 48, 62, 5.5],
    [82, 114, 55, 6],
    [94, 91, 62, 5.5],
    [101, 67, 68, 5],
  ] as const

  return (
    <svg
      viewBox="0 0 125 180"
      fill="none"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <g stroke="#AD9C7D" strokeLinecap="round">
        <path
          d="M58 176C57 143 53 110 50 77 48 55 49 31 54 10"
          strokeWidth="1.5"
        />
        <path d="M51 116C40 99 29 82 18 62" strokeWidth="1" />
        <path d="M50 91C39 75 29 55 25 36" strokeWidth="0.85" />
        <path d="M52 130C68 114 84 94 96 70" strokeWidth="1" />
        <path d="M50 103C65 88 76 69 84 49" strokeWidth="0.85" />
        <path d="M51 76C62 61 68 44 68 27" strokeWidth="0.75" />
      </g>
      {leaves.map(([x, y, angle, size], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <path
            d={`M0 0C${size * 0.35} ${-size * 0.55} ${size * 0.5} ${-size * 1.35} 0 ${-size * 1.8}C${-size * 0.52} ${-size * 1.25} ${-size * 0.4} ${-size * 0.48} 0 0Z`}
            fill={i % 3 === 0 ? "#C5B58F" : "#D2C7A8"}
            stroke="#AFA080"
            strokeWidth="0.35"
            opacity={0.72}
          />
          <path
            d={`M0 0V${-size * 1.55}`}
            stroke="#A99B7F"
            strokeWidth="0.35"
          />
        </g>
      ))}
      <g fill="#B9A67F" stroke="#9F8D6E" strokeWidth="0.3" opacity="0.76">
        {[
          [17, 61],
          [25, 36],
          [54, 10],
          [68, 27],
          [84, 49],
          [96, 70],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse cy="-3.2" rx="2.2" ry="4.2" transform="rotate(-32)" />
            <ellipse cy="-3.2" rx="2.2" ry="4.2" transform="rotate(32)" />
            <ellipse cy="-4" rx="2" ry="4" />
          </g>
        ))}
      </g>
    </svg>
  )
}

function SmallFlower({
  color = "#E4BBB6",
  className = "",
  style,
}: {
  color?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M41 72C40 59 39 49 40 38"
        stroke="#9EA58F"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M40 58C34 52 29 49 24 47M40 51C46 47 51 43 54 38"
        stroke="#9EA58F"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M32 53c-6 1-9-2-10-6 5-1 9 1 10 6ZM46 47c5-4 9-3 12 0-3 4-8 5-12 0Z"
        fill="#B7BDA8"
        stroke="#969E87"
        strokeWidth="0.4"
        opacity="0.72"
      />
      <g transform="translate(40 30)">
        {[0, 72, 144, 216, 288].map((deg, i) => (
          <path
            key={i}
            d="M0-1C-6-6-7-16-1-20 6-17 8-7 0-1Z"
            fill={color}
            stroke="#A89C91"
            strokeWidth="0.45"
            opacity={0.68 + (i % 2) * 0.1}
            transform={`rotate(${deg + (i % 2 ? 3 : -2)})`}
          />
        ))}
        <circle r="6" fill="#E7D5A2" stroke="#B9A67C" strokeWidth="0.55" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <circle
            key={deg}
            cx="0"
            cy="-3.6"
            r="0.9"
            fill="#8C775D"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r="1.3" fill="#8C775D" />
      </g>
    </svg>
  )
}

// ─── Compass SVG ─────────────────────────────────────────────────────────────

function Compass({
  size = 90,
  className = "",
  style,
}: {
  size?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      style={style}
      aria-label="Bússola"
    >
      <circle
        cx={50}
        cy={50}
        r={46}
        fill="#F3EBDD"
        stroke="#C4B49A"
        strokeWidth="1.5"
      />
      <circle
        cx={50}
        cy={50}
        r={38}
        fill="none"
        stroke="#C4B49A"
        strokeWidth="0.6"
        strokeDasharray="2 4"
      />
      {["N", "S", "L", "O"].map((l, i) => {
        const a = i * 90
        const r = 28
        const x = 50 + r * Math.sin((a * Math.PI) / 180)
        const y = 50 - r * Math.cos((a * Math.PI) / 180)
        return (
          <text
            key={l}
            x={x}
            y={y + 4}
            textAnchor="middle"
            fontSize="8"
            fill="#716052"
            fontFamily="serif"
            fontWeight="600"
          >
            {l}
          </text>
        )
      })}
      {[...Array(16)].map((_, i) => {
        const a = i * 22.5
        const r1 = 36
        const r2 = i % 4 === 0 ? 30 : 33
        return (
          <line
            key={i}
            x1={50 + r1 * Math.sin((a * Math.PI) / 180)}
            y1={50 - r1 * Math.cos((a * Math.PI) / 180)}
            x2={50 + r2 * Math.sin((a * Math.PI) / 180)}
            y2={50 - r2 * Math.cos((a * Math.PI) / 180)}
            stroke="#C4B49A"
            strokeWidth="0.7"
          />
        )
      })}
      <g className="compass-needle">
        {/* North needle — rose */}
        <polygon points="50,18 46,50 50,44 54,50" fill="#D6A5A0" />
        {/* South needle — dark */}
        <polygon points="50,82 46,50 50,56 54,50" fill="#8F8174" />
      </g>
      <circle cx={50} cy={50} r={3} fill="#716052" />
    </svg>
  )
}

// ─── Stamp ────────────────────────────────────────────────────────────────────

function Stamp({
  children,
  color = "#B9CED8",
  rotate = 0,
  className = "",
  style,
}: {
  children: ReactNode
  color?: string
  rotate?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center p-2 ${className}`}
      style={{ transform: `rotate(${rotate}deg)`, ...style }}
    >
      <div
        className="relative border-4 p-2 flex flex-col items-center justify-center"
        style={{
          borderColor: color,
          borderStyle: "dashed",
          background: `${color}22`,
          minWidth: 54,
          minHeight: 54,
          boxShadow: "1px 1px 4px rgba(0,0,0,0.1)",
        }}
      >
        <div className="text-center">{children}</div>
      </div>
    </div>
  )
}

function Postmark({
  text,
  topText = "AMOR",
  bottomText = "BRASIL",
  className = "",
  style,
}: {
  text: string
  topText?: string
  bottomText?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      style={style}
      aria-hidden="true"
      opacity={0.35}
    >
      <circle
        cx={40}
        cy={40}
        r={36}
        fill="none"
        stroke="#716052"
        strokeWidth="2"
      />
      <circle
        cx={40}
        cy={40}
        r={28}
        fill="none"
        stroke="#716052"
        strokeWidth="1"
      />
      {topText && (
        <text
          x={40}
          y={36}
          textAnchor="middle"
          fontSize="7"
          fill="#716052"
          fontFamily="serif"
          letterSpacing="2"
        >
          {topText}
        </text>
      )}
      <text
        x={40}
        y={topText ? 46 : bottomText ? 42 : 43}
        textAnchor="middle"
        fontSize={topText ? 8 : bottomText ? 9 : 10}
        fill="#716052"
        fontFamily="serif"
        fontWeight="700"
      >
        {text}
      </text>
      {bottomText && (
        <text
          x={40}
          y={topText ? 56 : 53}
          textAnchor="middle"
          fontSize="6"
          fill="#716052"
          fontFamily="serif"
        >
          {bottomText}
        </text>
      )}
    </svg>
  )
}

// ─── Washi Tape ───────────────────────────────────────────────────────────────

function WashiTape({
  color,
  width = 80,
  rotate = -2,
  className = "",
  style,
}: {
  color: string
  width?: number
  rotate?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`absolute pointer-events-none ${className}`}
      style={{
        width,
        height: 18,
        backgroundColor: color,
        opacity: 0.65,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        ...style,
      }}
    />
  )
}

// ─── Paper clip SVG ───────────────────────────────────────────────────────────

function PaperClip({
  className = "",
  style,
}: {
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 24 60"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M12,4 C8,4 5,7 5,11 L5,44 C5,51 9,56 14,56 C19,56 22,51 22,44 L22,14 C22,9 19,6 15,6 C11,6 9,9 9,14 L9,44 C9,47 11,49 14,49 C17,49 18,47 18,44 L18,16"
        stroke="#9B9086"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}

// ─── Pin / tachinha ───────────────────────────────────────────────────────────

function Pin({ color = "#D6A5A0" }: { color?: string }) {
  return (
    <div className="flex flex-col items-center" style={{ marginBottom: -6 }}>
      <div
        style={{
          width: 14,
          height: 14,
          borderRadius: "50% 50% 50% 0",
          background: color,
          transform: "rotate(-45deg)",
          boxShadow: "0 2px 4px rgba(0,0,0,0.25)",
        }}
      />
      <div
        style={{ width: 2, height: 10, background: "#9B9086", marginTop: -2 }}
      />
    </div>
  )
}

// ─── Torn paper ───────────────────────────────────────────────────────────────

function TornEdge({ color, flip = false }: { color: string; flip?: boolean }) {
  const d =
    "M0,24 C80,8 160,20 240,10 C320,2 400,18 480,10 C560,2 640,16 720,8 C800,0 880,14 960,8 C1040,2 1120,16 1200,10 L1200,24 Z"
  const dFlip =
    "M0,0 C80,16 160,4 240,14 C320,22 400,8 480,16 C560,22 640,8 720,16 C800,24 880,10 960,16 C1040,22 1120,8 1200,14 L1200,0 Z"
  return (
    <svg
      className="w-full"
      style={{ height: 24, display: "block" }}
      viewBox="0 0 1200 24"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path className="torn-paper-edge" d={flip ? dFlip : d} fill={color} />
    </svg>
  )
}

function TornPaper({
  color,
  children,
  className = "",
  style,
}: {
  color: string
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return (
    <div className={`relative ${className}`} style={style}>
      <TornEdge color={color} />
      <div className="torn-paper-surface" style={{ background: color }}>
        {children}
      </div>
      <TornEdge color={color} flip />
    </div>
  )
}

// ─── Photo frame variants ─────────────────────────────────────────────────────

function CornerBracket({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const t = pos.includes("t") ? 0 : undefined
  const b = pos.includes("b") ? 0 : undefined
  const l = pos.includes("l") ? 0 : undefined
  const r = pos.includes("r") ? 0 : undefined
  return (
    <div
      className="photo-corner-bracket absolute"
      style={{
        top: t,
        bottom: b,
        left: l,
        right: r,
        width: 16,
        height: 16,
        borderTop: pos.includes("t") ? "2.5px solid #2a2520" : undefined,
        borderBottom: pos.includes("b") ? "2.5px solid #2a2520" : undefined,
        borderLeft: pos.includes("l") ? "2.5px solid #2a2520" : undefined,
        borderRight: pos.includes("r") ? "2.5px solid #2a2520" : undefined,
      }}
    />
  )
}

function PhotoWithCorners({
  children,
  className = "",
  style,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return (
    <div className={`relative ${className}`} style={{ padding: 4, ...style }}>
      {(["tl", "tr", "bl", "br"] as const).map((p) => (
        <CornerBracket key={p} pos={p} />
      ))}
      {children}
    </div>
  )
}

function PhotoBox({
  label,
  color = "#F0ECE4",
  className = "",
  style,
}: {
  label: string
  color?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`photo-box-placeholder flex flex-col items-center justify-center ${className}`}
      style={{ background: color, ...style }}
    >
      <span style={{ fontSize: 28, opacity: 0.3 }}>📷</span>
      <span
        className="font-script text-center text-xs mt-1 px-2"
        style={{ color: "#8a7f75", lineHeight: 1.3 }}
      >
        {label}
      </span>
    </div>
  )
}

function Polaroid({
  label,
  photoLabel,
  photoSrc,
  photoAlt,
  photoPosition = "center",
  rotate = 0,
  className = "",
  photoColor = "#F0ECE4",
  photoSize = 140,
  labelAlign = "center",
  labelNoWrap = false,
  labelFontSize = 13,
  style,
}: {
  label: string
  photoLabel: string
  photoSrc?: string
  photoAlt?: string
  photoPosition?: string
  rotate?: number
  className?: string
  photoColor?: string
  photoSize?: number
  labelAlign?: "start" | "center"
  labelNoWrap?: boolean
  labelFontSize?: number
  style?: CSSProperties
}) {
  return (
    <div
      className={`photo-hover polaroid-interactive inline-block ${className}`}
      style={
        {
          background: "#FDFAF5",
          padding: "8px 8px 8px",
          boxShadow: "2px 4px 14px rgba(0,0,0,0.14)",
          transform: `rotate(${rotate}deg)`,
          "--polaroid-angle": `${rotate}deg`,
          ...style,
        } as CSSProperties
      }
    >
      {photoSrc ? (
        <img
          className="polaroid-photo"
          src={photoSrc}
          alt={photoAlt ?? label.replace("\n", " ")}
          width={photoSize}
          height={photoSize}
          loading="lazy"
          decoding="async"
          draggable={false}
          style={{
            width: photoSize,
            height: photoSize,
            objectPosition: photoPosition,
          }}
        />
      ) : (
        <PhotoBox
          label={photoLabel}
          color={photoColor}
          style={{ width: photoSize, height: photoSize }}
        />
      )}
      <p
        className="font-script text-center mt-1"
        style={{
          width: photoSize,
          minHeight: 31,
          marginLeft: "auto",
          marginRight: "auto",
          display: "flex",
          alignItems: "center",
          justifyContent: labelAlign === "start" ? "flex-start" : "center",
          textAlign: labelAlign === "start" ? "left" : "center",
          fontSize: labelFontSize,
          color: "#716052",
          lineHeight: 1.15,
          whiteSpace: labelNoWrap ? "nowrap" : "pre-line",
        }}
      >
        {label}
      </p>
    </div>
  )
}

// ─── Map fragment ─────────────────────────────────────────────────────────────

function MapFragment({
  className = "",
  style,
}: {
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 260 180"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <rect width={260} height={180} fill="#F0EAD8" rx={3} />
      {/* grid lines */}
      {[40, 80, 120, 160, 200].map((x) => (
        <line
          key={x}
          x1={x}
          y1={0}
          x2={x}
          y2={180}
          stroke="#D4C9A8"
          strokeWidth="0.5"
        />
      ))}
      {[36, 72, 108, 144].map((y) => (
        <line
          key={y}
          x1={0}
          y1={y}
          x2={260}
          y2={y}
          stroke="#D4C9A8"
          strokeWidth="0.5"
        />
      ))}
      {/* roads */}
      <path
        d="M20,90 C60,80 100,100 140,85 C180,70 220,95 250,80"
        stroke="#C4B49A"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M130,10 C125,40 130,70 120,100 C110,130 115,155 120,175"
        stroke="#C4B49A"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M10,140 C50,130 90,150 130,140 C170,130 200,145 250,135"
        stroke="#C4B49A"
        strokeWidth="1.2"
        fill="none"
      />
      {/* terrain blobs */}
      <ellipse cx={70} cy={50} rx={30} ry={18} fill="#D4C9A8" opacity={0.5} />
      <ellipse cx={190} cy={130} rx={25} ry={15} fill="#D4C9A8" opacity={0.4} />
      {/* heart pin */}
      <text x={128} y={92} fontSize={12} fill="#D6A5A0">
        ♥
      </text>
      {/* dotted route */}
      <path
        d="M30,90 C70,60 160,110 230,75"
        stroke="#B9CED8"
        strokeWidth="1.5"
        strokeDasharray="5 4"
        fill="none"
        opacity={0.8}
      />
    </svg>
  )
}

function TornMapScrap({
  className = "",
  style,
}: {
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`torn-map-scrap ${className}`}
      style={style}
      aria-hidden="true"
    >
      <svg viewBox="0 0 210 350" className="torn-map-paper">
        <defs>
          <clipPath id="torn-map-edge">
            <path d="M12 3 35 7 58 2 82 6 107 3 130 8 156 2 181 6 207 3 204 28 208 54 203 81 207 110 202 139 208 166 203 194 207 222 202 251 207 278 203 308 207 345 181 341 156 347 131 342 106 348 82 343 58 347 35 341 7 346 11 319 5 292 10 263 6 236 11 207 5 179 10 151 6 122 11 94 5 65 10 38Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#torn-map-edge)">
          <rect width="210" height="350" fill="#EDE4D3" />
          <g stroke="#C8B89B" strokeWidth="0.65" opacity="0.72">
            {[28, 58, 88, 118, 148, 178].map((x) => (
              <line key={`x-${x}`} x1={x} y1="0" x2={x} y2="350" />
            ))}
            {[34, 70, 106, 142, 178, 214, 250, 286, 322].map((y) => (
              <line key={`y-${y}`} x1="0" y1={y} x2="210" y2={y} />
            ))}
          </g>
          <g fill="#D3C5A7" opacity="0.42">
            <path d="M-12 44C22 18 54 24 68 51c11 21-10 44-38 48-27 4-56-25-42-55Z" />
            <path d="M137 91c34-19 65-6 80 24 12 25-8 48-37 47-31-1-68-48-43-71Z" />
            <path d="M13 234c28-23 70-10 78 23 7 28-21 50-53 43-30-7-47-45-25-66Z" />
          </g>
          <g fill="none" strokeLinecap="round">
            <path
              d="M-8 122C34 94 68 143 110 116c38-25 66 7 111-25"
              stroke="#A9997D"
              strokeWidth="2.2"
            />
            <path
              d="M47-9c23 54-13 83 15 131 20 35 10 74-5 113-12 32 0 78 22 127"
              stroke="#B4A487"
              strokeWidth="1.7"
            />
            <path
              d="M-11 286c34-27 77-4 105-26 35-27 63-10 127-33"
              stroke="#BAAA8E"
              strokeWidth="1.5"
            />
            <path
              d="M16 325c40-35 76-34 105-69 23-28 39-67 78-92"
              stroke="#9DB1B6"
              strokeWidth="1.6"
              strokeDasharray="6 5"
            />
            <path
              d="M14 184c41-24 77 20 113-1 31-18 50-50 91-51"
              stroke="#C99D94"
              strokeWidth="1.35"
              strokeDasharray="3 5"
            />
            <path
              d="M104 37c20-12 46-9 60 7M98 45c25-17 61-13 78 7M92 54c30-22 74-17 94 7"
              stroke="#B4A78E"
              strokeWidth="0.8"
              opacity="0.7"
            />
          </g>
          <g
            fill="#8D806F"
            fontFamily="serif"
            fontSize="7"
            letterSpacing="1"
            opacity="0.7"
          >
            <text x="119" y="80">
              NORTE
            </text>
            <text x="18" y="220">
              NOSSA ROTA
            </text>
            <text x="105" y="309">
              08 · 09 · 26
            </text>
          </g>
          <text x="126" y="182" fontSize="16" fill="#C58F87">
            ♥
          </text>
        </g>
        <path
          d="M12 3 35 7 58 2 82 6 107 3 130 8 156 2 181 6 207 3 204 28 208 54 203 81 207 110 202 139 208 166 203 194 207 222 202 251 207 278 203 308 207 345 181 341 156 347 131 342 106 348 82 343 58 347 35 341 7 346 11 319 5 292 10 263 6 236 11 207 5 179 10 151 6 122 11 94 5 65 10 38Z"
          fill="none"
          stroke="#CDBFA7"
          strokeWidth="0.8"
          opacity="0.8"
        />
      </svg>
      <span className="torn-map-tape" />
    </div>
  )
}

// ─── Dotted route path ────────────────────────────────────────────────────────

function DottedRoute({
  d,
  width = "100%",
  height = 100,
  viewBox,
  className = "",
  style,
}: {
  d: string
  width?: string | number
  height?: number
  viewBox?: string
  className?: string
  style?: CSSProperties
}) {
  const ref = useRef<SVGPathElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(containerRef)
  return (
    <div
      ref={containerRef}
      className={`pointer-events-none ${className}`}
      style={style}
      aria-hidden="true"
    >
      <svg
        width={width}
        height={height}
        viewBox={viewBox}
        preserveAspectRatio={viewBox ? "none" : undefined}
        style={{ overflow: "visible" }}
      >
        <path
          ref={ref}
          d={d}
          stroke="#9B9086"
          strokeWidth="2"
          strokeDasharray="7 5"
          fill="none"
          opacity={0.45}
          className={`route-path ${inView ? "in-view" : ""}`}
        />
        <text
          className={`route-path ${inView ? "in-view" : ""}`}
          style={{ animationDelay: "1.8s" }}
        >
          <textPath href="#plane-path">✈</textPath>
        </text>
      </svg>
    </div>
  )
}

type OrganicTrailVariant = "loop" | "wander" | "curl"

const organicTrailPaths: Record<OrganicTrailVariant, {
  solid: string
  dashed: string
  endY: number
}> = {
  loop: {
    solid:
      "M8 53C74 13 132 79 205 42C269 10 344 9 350 43C356 78 296 81 292 47C288 8 383 9 457 48",
    dashed: "M457 48C514 82 557 13 620 36C677 57 723 22 792 46",
    endY: 46,
  },
  wander: {
    solid:
      "M8 31C73 72 137 3 211 39C273 70 337 61 350 31C363 2 311-6 300 26C289 60 389 73 463 37",
    dashed: "M463 37C533 2 572 77 645 43C699 18 744 55 792 30",
    endY: 30,
  },
  curl: {
    solid:
      "M8 59C82 14 134 72 207 49C263 31 289 2 330 12C371 22 373 69 338 76C301 83 281 45 307 24C340-2 401 25 454 55",
    dashed: "M454 55C521 84 551 5 626 30C681 49 725 71 792 38",
    endY: 38,
  },
}

function OrganicTrail({
  variant = "loop",
  className = "",
}: {
  variant?: OrganicTrailVariant
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const trail = organicTrailPaths[variant]

  return (
    <div
      ref={ref}
      className={`organic-trail ${inView ? "in-view" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 800 90" preserveAspectRatio="none">
        <path pathLength="1" d={trail.solid} className="organic-trail-solid" />
        <path d={trail.dashed} className="organic-trail-dashed" />
        <circle cx="792" cy={trail.endY} r="4" className="organic-trail-end" />
        <circle
          cx="792"
          cy={trail.endY}
          r="8"
          className="organic-trail-end-ring"
        />
      </svg>
    </div>
  )
}

// ─── Hero nav cards ───────────────────────────────────────────────────────────

type NavIconName = "book" | "rings" | "gift" | "shop" | "envelope" | "map"

const NAV_CARDS: {
  anchor: string
  label: string
  icon: NavIconName
  rotate: number
}[] = [
  {
    anchor: "#casamento",
    label: "Casamento Civil",
    icon: "rings",
    rotate: 0.8,
  },
  { anchor: "#historia", label: "Nossa História", icon: "book", rotate: -1.2 },
  { anchor: "#aventuras", label: "Aventuras", icon: "map", rotate: 0.6 },
  {
    anchor: "#presentes",
    label: "Lista de Presentes",
    icon: "gift",
    rotate: -0.6,
  },
]

function NavIcon({ name }: { name: NavIconName }) {
  const shared = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.35,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  }

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...shared}>
      {name === "book" && (
        <>
          <path d="M4.5 6.5c4.2-.8 7.7.2 11.5 3.2v16c-3.8-3-7.3-4-11.5-3.2z" />
          <path d="M27.5 6.5c-4.2-.8-7.7.2-11.5 3.2v16c3.8-3 7.3-4 11.5-3.2z" />
          <path d="M16 9.7v16" />
        </>
      )}
      {name === "rings" && (
        <>
          <circle cx="12.3" cy="18.2" r="7" />
          <circle cx="19.7" cy="18.2" r="7" />
          <path d="m16.1 8.5 3.4-3.2 3.4 3.2-3.4 3.3zM17 8.5h5" />
        </>
      )}
      {name === "gift" && (
        <>
          <path d="M5 13h22v14H5zM3.5 9.5h25V14h-25zM16 9.5V27" />
          <path d="M16 9.5c-4.7.2-7.3-1.2-6.8-3.2.6-2.3 4.2-1.4 6.8 3.2Zm0 0c4.7.2 7.3-1.2 6.8-3.2-.6-2.3-4.2-1.4-6.8 3.2Z" />
        </>
      )}
      {name === "shop" && (
        <>
          <path d="M6 12.5v14h20v-14M4 12.5h24l-2.5-7h-19z" />
          <path d="M10 12.5v2.2a3 3 0 0 0 6 0v-2.2M16 12.5v2.2a3 3 0 0 0 6 0v-2.2M11 26.5v-7h10v7" />
        </>
      )}
      {name === "envelope" && (
        <>
          <rect x="4" y="7" width="24" height="18" rx="1" />
          <path d="m5 9 11 9 11-9" />
          <path d="M16 14.2c-2.3-3.4-6.2-.5-3.6 2.2L16 20l3.6-3.6c2.6-2.7-1.3-5.6-3.6-2.2Z" />
        </>
      )}
      {name === "map" && (
        <>
          <path d="m4.5 7 7.5-2.5 8 3 7.5-2.5v20L20 27.5l-8-3L4.5 27zM12 4.5v20M20 7.5v20" />
          <path d="M15.2 14.3c0-2.8 4.2-2.8 4.2 0 0 2-2.1 4.2-2.1 4.2s-2.1-2.2-2.1-4.2Z" />
        </>
      )}
    </svg>
  )
}

function NavCard({ anchor, label, icon, rotate }: typeof NAV_CARDS[0]) {
  return (
    <a
      href={anchor}
      className="scrapbook-nav-link group"
      style={{ "--card-rotate": `${rotate}deg` } as CSSProperties}
    >
      <span className="scrapbook-nav-pin" aria-hidden="true" />
      <div className="scrapbook-nav-paper">
        <span className="scrapbook-nav-icon">
          <NavIcon name={icon} />
        </span>
        <span className="scrapbook-nav-label">{label}</span>
      </div>
    </a>
  )
}

function HeroBalloonCluster({
  onBalloonPop,
}: {
  onBalloonPop: (balloonId: string) => void
}) {
  const [poppedBalloons, setPoppedBalloons] = useState<Set<number>>(
    () => new Set(),
  )
  const balloons = [
    { cx: 43, cy: 47, rx: 17, ry: 22, color: "#E5B9B4", rotate: -16 },
    { cx: 67, cy: 31, rx: 17, ry: 23, color: "#E8D09D", rotate: -7 },
    { cx: 94, cy: 27, rx: 18, ry: 24, color: "#B9CED8", rotate: 2 },
    { cx: 120, cy: 35, rx: 17, ry: 23, color: "#D9C6A6", rotate: 10 },
    { cx: 142, cy: 54, rx: 16, ry: 22, color: "#E4BBB6", rotate: 17 },
    { cx: 55, cy: 72, rx: 18, ry: 24, color: "#C6D1B5", rotate: -11 },
    { cx: 82, cy: 62, rx: 19, ry: 26, color: "#F0D8B0", rotate: -3 },
    { cx: 110, cy: 65, rx: 19, ry: 25, color: "#ACC4CF", rotate: 5 },
    { cx: 135, cy: 79, rx: 17, ry: 23, color: "#E6C4BD", rotate: 13 },
    { cx: 74, cy: 91, rx: 17, ry: 23, color: "#D8C5A4", rotate: -7 },
    { cx: 102, cy: 91, rx: 18, ry: 24, color: "#D5B8B1", rotate: 4 },
  ]

  const popBalloon = (index: number) => {
    if (poppedBalloons.has(index)) return
    setPoppedBalloons((current) => new Set(current).add(index))
    onBalloonPop(String(index))
  }

  return (
    <svg
      className="hero-balloon-cluster"
      viewBox="0 0 185 225"
      aria-label="Balões interativos"
    >
      <defs>
        <filter
          id="balloon-soft-shadow"
          x="-30%"
          y="-30%"
          width="160%"
          height="180%"
        >
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="3"
            floodColor="#7B6D5D"
            floodOpacity="0.16"
          />
        </filter>
        <filter
          id="balloon-watercolor"
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.035"
            numOctaves="2"
            seed="8"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" />
        </filter>
      </defs>

      <g fill="none" stroke="#9E8D78" strokeWidth="0.75" opacity="0.58">
        {balloons.map((balloon, index) => (
          <path
            key={`string-${index}`}
            className={poppedBalloons.has(index) ? "is-popped" : ""}
            d={`M${balloon.cx} ${balloon.cy + balloon.ry - 1} Q${90 + (index % 3) * 5} 132 94 169`}
          />
        ))}
      </g>

      <g filter="url(#balloon-soft-shadow)">
        {balloons.map((balloon, index) => (
          <g
            key={`balloon-${index}`}
            transform={`rotate(${balloon.rotate} ${balloon.cx} ${balloon.cy})`}
            role="button"
            tabIndex={poppedBalloons.has(index) ? -1 : 0}
            aria-label={`Estourar balão ${index + 1}`}
            data-easter-balloon={index}
            className={`hero-balloon-target ${poppedBalloons.has(index) ? "is-popped" : ""}`}
            onClick={() => popBalloon(index)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault()
                popBalloon(index)
              }
            }}
          >
            <ellipse
              cx={balloon.cx}
              cy={balloon.cy}
              rx={balloon.rx}
              ry={balloon.ry}
              fill={balloon.color}
              fillOpacity="0.82"
              stroke="#9E8D78"
              strokeOpacity="0.24"
              strokeWidth="0.7"
              filter="url(#balloon-watercolor)"
            />
            <ellipse
              cx={balloon.cx - balloon.rx * 0.32}
              cy={balloon.cy - balloon.ry * 0.34}
              rx={balloon.rx * 0.2}
              ry={balloon.ry * 0.34}
              fill="#FFF9EE"
              opacity="0.32"
            />
            <path
              d={`M${balloon.cx - 3} ${balloon.cy + balloon.ry - 1}  ${balloon.cx} ${balloon.cy + balloon.ry + 5}  ${balloon.cx + 3} ${balloon.cy + balloon.ry - 1}Z`}
              fill={balloon.color}
              opacity="0.8"
            />
          </g>
        ))}
      </g>
    </svg>
  )
}

// ─── Hero section ─────────────────────────────────────────────────────────────

function HeroSection({
  onBalloonPop,
}: {
  onBalloonPop: (balloonId: string) => void
}) {
  return (
    <section
      id="inicio"
      className="relative w-full"
      style={{ paddingTop: 32, paddingBottom: 28 }}
    >
      {/* Decorative gypsophila top-left */}
      <Gypsophila
        className="absolute pointer-events-none"
        style={{
          left: -20,
          top: 30,
          width: 110,
          opacity: 0.7,
          transform: "rotate(15deg)",
        }}
      />
      <Gypsophila
        className="absolute pointer-events-none"
        style={{
          right: -15,
          top: 80,
          width: 90,
          opacity: 0.6,
          transform: "rotate(-20deg)",
        }}
      />

      <div className="relative mx-auto" style={{ maxWidth: 860 }}>
        <div className="hero-torn-backdrop" aria-hidden="true" />

        {/* Top composition */}
        <div
          className="hero-composition relative flex items-start justify-center"
          style={{ minHeight: 390 }}
        >
          {/* Left photo block */}
          <Reveal
            className="hero-side-left absolute"
            style={
              {
                left: -22,
                top: 60,
                zIndex: 10,
                "--reveal-rotate": "-2deg",
              } as CSSProperties
            }
          >
            <div className="hero-photo-balloon-rig">
              <HeroBalloonCluster onBalloonPop={onBalloonPop} />
              <PhotoWithCorners
                className="photo-hover"
                style={{ transform: "rotate(-3deg)" }}
              >
                <div
                  className="hero-car-frame flex items-center justify-center"
                  style={{
                    width: 245,
                    height: 205,
                    padding: 8,
                    background: "rgba(250, 246, 238, 0.92)",
                    boxShadow: "1px 3px 12px rgba(73, 60, 48, 0.08)",
                  }}
                >
                  <img
                    src="/images/casamento-carro.png"
                    alt="Ilustração de Deborah, João Filipe e seu cachorro em um carro de casamento"
                    width={900}
                    height={675}
                    decoding="async"
                    draggable={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </PhotoWithCorners>
              {/* Washi tape */}
              <WashiTape
                color="#B9CED8"
                width={60}
                rotate={-45}
                className="absolute"
                style={{ top: -6, left: 20 }}
              />
            </div>
            {/* Map fragment behind */}
            <MapFragment
              className="absolute pointer-events-none"
              style={{
                width: 160,
                bottom: -30,
                left: -40,
                zIndex: -1,
                opacity: 0.8,
                transform: "rotate(4deg)",
              }}
            />
          </Reveal>

          {/* Center title paper */}
          <Reveal
            className="hero-center-card relative z-20 mx-auto text-center px-6 py-8"
            style={{
              width: 340,
              maxWidth: "calc(100vw - 48px)",
              boxSizing: "border-box",
              background: "#FAF6EE",
              boxShadow: "2px 6px 20px rgba(0,0,0,0.1)",
              border: "1px solid rgba(0,0,0,0.05)",
              marginTop: 20,
            }}
          >
            {/* Stamp top-right of title card */}
            <Stamp
              color="#E4BBB6"
              rotate={8}
              className="absolute stamp-reveal in-view"
              style={
                {
                  top: -18,
                  right: -20,
                  "--stamp-rotate": "8deg",
                } as CSSProperties
              }
            >
              <span
                className="font-serif text-xs font-bold text-center"
                style={{ color: "#D6A5A0", lineHeight: 1.1 }}
              >
                08
                <br />
                <span style={{ fontSize: 10 }}>SET</span>
                <br />
                26
              </span>
            </Stamp>
            <div
              className="hero-book-title"
              aria-label="Nosso Livro de Aventuras"
            >
              <span className="hero-book-eyebrow">Nosso</span>
              <h1 className="hero-book-main">
                <span>Livro de</span>
                <span>Aventuras</span>
              </h1>
            </div>
            <div className="hero-title-divider" />
            <img
              className="couple-lettering-image"
              src="/images/deborah-joao-filipe-lettering.png"
              alt={`${siteConfig.couple.bride} e ${siteConfig.couple.groom}`}
              width={1672}
              height={940}
              decoding="async"
              draggable={false}
            />
            <p
              className="font-script mt-3"
              style={{ fontSize: 16, color: "#9B9086" }}
            >
              E assim começa a nossa maior aventura.
            </p>
            <p
              className="font-sans mt-2"
              style={{ fontSize: 12, color: "#A09080", letterSpacing: "0.1em" }}
            >
              {siteConfig.date.toUpperCase()}
            </p>
            {/* Small flowers bottom of title */}
            <SmallFlower
              color="#E4BBB6"
              className="absolute pointer-events-none"
              style={{
                width: 28,
                bottom: -10,
                left: 20,
                opacity: 0.6,
                transform: "rotate(-20deg)",
              }}
            />
            <SmallFlower
              color="#B9CED8"
              className="absolute pointer-events-none"
              style={{
                width: 22,
                bottom: 10,
                right: 16,
                opacity: 0.5,
                transform: "rotate(30deg)",
              }}
            />
          </Reveal>

          {/* Right photo + tag */}
          <Reveal
            className="hero-side-right absolute"
            style={
              {
                right: 35,
                top: 30,
                zIndex: 10,
                "--reveal-rotate": "2deg",
              } as CSSProperties
            }
          >
            <Polaroid
              label="Você, eu e o Hulk"
              photoLabel="hero-secondary.jpg"
              photoSrc="/photos/hero-secondary.jpg"
              photoAlt="Deborah e João Filipe sorrindo com seu cachorro"
              photoPosition="center 36%"
              labelAlign="start"
              labelNoWrap
              labelFontSize={11.5}
              rotate={3}
              style={{ width: 170 }}
            />
            {/* Travel tag */}
            <Reveal
              className="absolute photo-hover"
              style={
                {
                  bottom: -30,
                  right: -10,
                  "--reveal-rotate": "5deg",
                } as CSSProperties
              }
            >
              <div
                className="hero-love-note flex flex-col items-center justify-center px-3 py-3 font-script"
                style={{
                  background: "#F3E3AD",
                  border: "1px solid rgba(0,0,0,0.08)",
                  transform: "rotate(5deg)",
                  boxShadow: "1px 2px 6px rgba(0,0,0,0.1)",
                  fontSize: 11,
                  color: "#716052",
                  textAlign: "center",
                  borderRadius: "2px 2px 2px 12px",
                }}
              >
                Nós
                <br />
                para sempre
              </div>
            </Reveal>
          </Reveal>

          {/* Dotted route connecting left and right */}
          <DottedRoute
            d="M0,30 C80,10 200,50 300,30"
            width={300}
            height={60}
            className="hero-side-route absolute pointer-events-none"
            style={
              { left: 180, top: 240, zIndex: 5, opacity: 0.6 } as CSSProperties
            }
          />

          {/* Postmark */}
          <Postmark
            text="2026"
            className="hero-postmark absolute pointer-events-none"
            style={{ right: 60, top: 10, width: 70 }}
          />
        </div>

        {/* Nav cards */}
        <Reveal className="hero-nav mt-5 flex flex-wrap justify-center px-1">
          {NAV_CARDS.map((c) => (
            <NavCard key={c.anchor} {...c} />
          ))}
        </Reveal>
      </div>

      {/* Bottom flowers */}
      <DriedBranch
        className="absolute pointer-events-none"
        style={{ left: "4%", bottom: 20, width: 80, opacity: 0.5 }}
      />
      <SmallFlower
        color="#ABB59A"
        className="absolute pointer-events-none"
        style={{
          right: "6%",
          bottom: 40,
          width: 36,
          opacity: 0.45,
          transform: "rotate(-15deg)",
        }}
      />
    </section>
  )
}

// ─── Story section ────────────────────────────────────────────────────────────

function StorySection() {
  return (
    <section
      id="historia"
      className="relative"
      style={{ paddingTop: 40, paddingBottom: 60 }}
    >
      <TornPaper color="#F3EBDD">
        <div className="mx-auto py-10 px-6" style={{ maxWidth: 860 }}>
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Text block */}
            <Reveal
              className="relative flex-shrink-0"
              style={{ maxWidth: 260 }}
            >
              <WashiTape
                color="#E4BBB6"
                width={90}
                rotate={-3}
                className="absolute"
                style={{ top: -10, left: 30 }}
              />
              <div
                className="story-copy-paper p-5 pt-8"
                style={{
                  background: "#FAF6EE",
                  boxShadow: "1px 3px 12px rgba(0,0,0,0.08)",
                }}
              >
                <p
                  className="font-serif uppercase tracking-widest mb-3"
                  style={{
                    fontSize: 10,
                    color: "#9B9086",
                    letterSpacing: "0.2em",
                  }}
                >
                  era uma vez... ♡
                </p>
                <h2
                  className="font-serif"
                  style={{ fontSize: 26, color: "#433D37" }}
                >
                  O Nosso
                  <br />
                  Enredo
                </h2>
                <div
                  style={{
                    width: 30,
                    height: 2,
                    background: "#D6A5A0",
                    margin: "10px 0",
                  }}
                />
                <p
                  className="font-sans"
                  style={{ fontSize: 13.5, color: "#716052", lineHeight: 1.7 }}
                >
                  Ela encontrou nele a calmaria e a leveza de que precisava.
                  Ele encontrou nela alguém com quem sonhar alto e viver novas
                  aventuras. Juntos, encontraram um lar um no outro.
                </p>
                <div className="story-tropes mt-5">
                  <p className="story-tropes-label font-script">
                    Digna de um Livro de Romance:
                  </p>
                  <div className="story-tropes-list">
                    {[
                      "Friends to Lovers",
                      "Golden Retriever",
                      "Second Chances",
                      "Grumpy × Sunshine",
                    ].map((trope) => (
                      <span key={trope} className="story-trope font-sans">
                        {trope}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Photos */}
            <div className="flex-1 relative">
              <Reveal
                className="relative z-10"
                style={{ "--reveal-rotate": "-1deg" } as CSSProperties}
              >
                <PhotoWithCorners
                  className="photo-hover"
                  style={{ transform: "rotate(-1deg)" }}
                >
                  <img
                    src="/photos/historia-1-horizontal.png"
                    alt="Deborah e João Filipe se beijando entre montanhas nevadas"
                    className="polaroid-photo"
                    width={1536}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    style={{
                      width: "100%",
                      height: 220,
                      objectPosition: "center 58%",
                    }}
                  />
                </PhotoWithCorners>
                <WashiTape
                  color="#C4CFB3"
                  width={70}
                  rotate={5}
                  className="absolute"
                  style={{ top: -8, right: 20 }}
                />
              </Reveal>

              <div className="flex flex-wrap justify-center gap-3 mt-3">
                <Reveal style={{ "--reveal-rotate": "2deg" } as CSSProperties}>
                  <Polaroid
                    label="Primeira foto"
                    photoLabel="história-2.jpg"
                    photoSrc="/photos/historia-4.jpg"
                    photoAlt="Deborah e João Filipe em uma foto do começo do relacionamento"
                    photoPosition="center 20%"
                    rotate={2}
                  />
                </Reveal>
                <Reveal style={{ "--reveal-rotate": "-2deg" } as CSSProperties}>
                  <Polaroid
                    label="O pedido"
                    photoLabel="história-3.jpg"
                    photoSrc="/photos/historia-2.jpg"
                    photoAlt="Deborah e João Filipe com flores e pétalas de rosas"
                    photoPosition="center 38%"
                    rotate={-2}
                  />
                </Reveal>
                <Reveal
                  style={{ "--reveal-rotate": "1.5deg" } as CSSProperties}
                >
                  <Polaroid
                    label="Foto mais recente"
                    photoLabel="história-4.jpg"
                    photoSrc="/photos/historia-3.jpg"
                    photoAlt="Deborah e João Filipe sorrindo juntos"
                    photoPosition="center 38%"
                    rotate={1.5}
                  />
                </Reveal>
              </div>
            </div>
          </div>

          <OrganicTrail variant="loop" className="mt-5" />
        </div>
      </TornPaper>

      {/* Decorative elements */}
      <Gypsophila
        className="absolute pointer-events-none"
        style={{
          right: 10,
          top: 60,
          width: 80,
          opacity: 0.55,
          transform: "rotate(-10deg)",
        }}
      />
      <MapFragment
        className="absolute pointer-events-none"
        style={{
          left: -20,
          bottom: 0,
          width: 120,
          opacity: 0.3,
          transform: "rotate(-5deg)",
        }}
      />
    </section>
  )
}

// ─── Adventures section ───────────────────────────────────────────────────────

function AdventuresSection({
  onPhotoClick,
}: {
  onPhotoClick: (photoId: string) => void
}) {
  const memos = [
    {
      label: "Divisa Chile\ne Argentina",
      src: "/photos/aventura-1.jpg",
      alt: "Montanhas cobertas de neve",
      position: "center 24%",
      rotate: -3,
    },
    {
      label: "Lagoinha, CE",
      src: "/photos/aventura-2.jpg",
      alt: "Deborah e João Filipe sorrindo diante do mar",
      position: "center 49%",
      rotate: 2,
    },
    {
      label: "Buenos Aires,\nArgentina",
      src: "/photos/aventura-3.jpg",
      alt: "Deborah e João Filipe em um teatro histórico",
      position: "center 58%",
      rotate: -1.5,
    },
    {
      label: "Pipa, RN",
      src: "/photos/aventura-4.jpg",
      alt: "Deborah e João Filipe em uma rua iluminada",
      position: "center 55%",
      rotate: 3,
    },
    {
      label: "Rio de Janeiro, RJ",
      src: "/photos/aventura-5.jpg",
      alt: "Selfie de Deborah e João Filipe sorrindo",
      position: "center 45%",
      rotate: -2,
    },
    {
      label: "Guaramiranga, CE",
      src: "/photos/aventura-6-cachoeira.jpg",
      alt: "Deborah e João Filipe diante de uma cachoeira",
      position: "center 48%",
      rotate: 1.5,
    },
    {
      label: "Ubajara, CE",
      src: "/photos/aventura-7.jpg",
      alt: "Deborah e João Filipe em um mirante nas montanhas",
      position: "center 48%",
      rotate: -2.5,
    },
    {
      label: "Lisboa, Portugal",
      src: "/photos/aventura-8.jpg",
      alt: "Deborah e João Filipe em um balanço iluminado em Lisboa",
      position: "center 54%",
      rotate: 2.2,
    },
    {
      label: "Porto, Portugal",
      src: "/photos/aventura-9.jpg",
      alt: "Deborah e João Filipe sorrindo em um mirante",
      position: "center 48%",
      rotate: -1.8,
    },
    {
      label: "Córdoba, Argentina",
      src: "/photos/aventura-10.jpg",
      alt: "Deborah e João Filipe sorrindo diante de uma roda-gigante",
      position: "center 44%",
      rotate: 1.3,
    },
    {
      label: "Aveiro, Portugal",
      src: "/photos/aventura-11.jpg",
      alt: "Deborah e João Filipe sorrindo em uma ponte de Aveiro",
      position: "center 48%",
      rotate: -2.2,
    },
    {
      label: "São Paulo, SP",
      src: "/photos/aventura-12.jpg",
      alt: "Deborah e João Filipe em um restaurante",
      position: "center 42%",
      rotate: 1.8,
    },
    {
      label: "Praia da Baleia, CE",
      src: "/photos/praia-da-baleia-ce.jpg",
      alt: "Deborah e João Filipe se divertindo na Praia da Baleia",
      position: "center 66%",
      rotate: -2.6,
    },
    {
      label: "Cumbuco, CE",
      src: "/photos/cumbuco-ce.jpg",
      alt: "Deborah e João Filipe sorrindo juntos em Cumbuco",
      position: "center 42%",
      rotate: 1.7,
    },
    {
      label: "Flecheiras, CE",
      src: "/photos/flecheiras-ce.jpg",
      alt: "Deborah e João Filipe sorrindo diante do mar em Flecheiras",
      position: "center 38%",
      rotate: -1.2,
    },
    {
      label: "Canoa Quebrada, CE",
      src: "/photos/canoa-quebrada-ce.jpg",
      alt: "Deborah e João Filipe sob o letreiro de Canoa Quebrada",
      position: "center 55%",
      rotate: 2.5,
    },
  ]

  return (
    <section id="aventuras" className="relative py-16">
      <TornMapScrap className="absolute pointer-events-none" />

      <div className="relative z-10 mx-auto px-4" style={{ maxWidth: 860 }}>
        <Reveal className="adventures-heading text-center mb-10">
          <p
            className="font-serif uppercase tracking-widest"
            style={{ fontSize: 11, color: "#9B9086", letterSpacing: "0.25em" }}
          >
            nossas aventuras ♡
          </p>
          <h2
            className="font-serif mt-1"
            style={{ fontSize: 28, color: "#433D37" }}
          >
            Pelo mundo afora
          </h2>
          <div
            style={{
              width: 50,
              height: 1.5,
              background: "#D6A5A0",
              margin: "8px auto 0",
            }}
          />
        </Reveal>

        {/* Scattered polaroid photos */}
        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {memos.map((m) => (
            <Reveal
              key={m.src}
              style={{ "--reveal-rotate": `${m.rotate}deg` } as CSSProperties}
            >
              <button
                type="button"
                className="adventure-photo-trigger"
                onClick={() => onPhotoClick(m.src)}
                aria-label={`Ver foto da aventura: ${m.label.replace("\n", " ")}`}
              >
                <Polaroid
                  label={m.label}
                  photoLabel={m.src.split("/").pop() ?? ""}
                  photoSrc={m.src}
                  photoAlt={m.alt}
                  photoPosition={m.position}
                  rotate={m.rotate}
                  photoSize={160}
                />
              </button>
            </Reveal>
          ))}
        </div>

        <div className="adventures-route">
          <DottedRoute
            d="M0 42C110 16 210 62 325 38C430 15 540 54 650 35C704 26 742 31 762 39"
            width="100%"
            height={80}
            viewBox="0 0 800 80"
            className="adventures-route-line"
          />
          <Compass
            size={82}
            className="adventures-route-compass pointer-events-none"
          />
        </div>
      </div>

      <SmallFlower
        color="#E9D69B"
        className="absolute pointer-events-none"
        style={{
          left: "3%",
          bottom: 60,
          width: 32,
          opacity: 0.4,
          transform: "rotate(20deg)",
        }}
      />
    </section>
  )
}

// ─── Plans section ("Coisas que ainda vamos fazer") ───────────────────────────

type PlanIconName =
  | "plane"
  | "home"
  | "dog"
  | "family"
  | "toast"
  | "church"
  | "heart"

const PLANS: { icon: PlanIconName; label: string; rotate: number }[] = [
  { icon: "plane", label: "Viajar\njuntos", rotate: -1.8 },
  { icon: "dog", label: "Viver aventuras\ncom o Hulk", rotate: 1.5 },
  { icon: "toast", label: "Celebrar\nconquistas", rotate: -1.2 },
  { icon: "church", label: "Casamento\nreligioso", rotate: 0.7 },
  { icon: "family", label: "Aumentar\na família", rotate: -0.5 },
  { icon: "heart", label: "Envelhecer\njuntos", rotate: 0.9 },
]

function PlanIcon({ name }: { name: PlanIconName }) {
  const shared = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.35,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  }

  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...shared}>
      {name === "plane" && (
        <>
          <path d="m5 23 29-14-10 22-5-8-8-1Z" />
          <path d="m19 23 15-14M11 22l-2 7 7-4" />
        </>
      )}
      {name === "home" && (
        <>
          <path d="M6 19 20 7l14 12v15H6Z" />
          <path d="M14 34V23h12v11M11 18h18" />
          <path d="M28 10V6h5v8" />
        </>
      )}
      {name === "dog" && (
        <>
          <path d="M12 15c-5-5-9-1-7 5 1 4 5 6 8 4M28 15c5-5 9-1 7 5-1 4-5 6-8 4" />
          <path d="M12 15c2-5 14-5 16 0l1 9c1 8-5 12-9 12s-10-4-9-12Z" />
          <circle cx="15.5" cy="22" r="1" fill="currentColor" stroke="none" />
          <circle cx="24.5" cy="22" r="1" fill="currentColor" stroke="none" />
          <path d="m17 28 3 2 3-2M20 30v3" />
        </>
      )}
      {name === "family" && (
        <>
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="28" cy="12" r="4.2" />
          <circle cx="20" cy="23" r="3.4" />
          <path d="M5.5 33c.6-7.1 2.7-11.8 6.5-11.8 2.2 0 3.9 1.5 5 4.2M34.5 33c-.6-7.1-2.7-11.8-6.5-11.8-2.2 0-3.9 1.5-5 4.2" />
          <path d="M14.5 35c.4-5.5 2.2-8.5 5.5-8.5s5.1 3 5.5 8.5" />
          <path d="M17.5 18.5c1.1-1.7 3.9-1.7 5 0" opacity="0.7" />
        </>
      )}
      {name === "toast" && (
        <>
          <path d="M8 7h10l-1 12c-.5 5-2 8-4 8s-3.5-3-4-8Z" />
          <path d="M13 27v7M9 35h8M22 7h10l-1 12c-.5 5-2 8-4 8s-3.5-3-4-8Z" />
          <path d="M27 27v7M23 35h8M9 17h8M23 17h8M18 13l4 3" />
        </>
      )}
      {name === "church" && (
        <>
          <path d="M20 4v8M16.5 7.5h7" />
          <path d="m9 19 11-8 11 8v16H9Z" />
          <path d="M15.5 35V24.5a4.5 4.5 0 0 1 9 0V35M6 35h28" />
          <path d="M12 20h4M24 20h4" />
        </>
      )}
      {name === "heart" && (
        <>
          <path d="M20 34S6 26 6 15c0-8 10-10 14-3 4-7 14-5 14 3 0 11-14 19-14 19Z" />
          <path d="M12 16c1-3 3-4 6-3" opacity="0.65" />
        </>
      )}
    </svg>
  )
}

function PlansSection() {
  return (
    <section id="planos" className="relative py-10">
      <TornPaper color="#F0EAE0">
        <div
          className="plans-content relative z-10 mx-auto py-8 px-4"
          style={{ maxWidth: 860 }}
        >
          <Reveal className="text-center mb-9">
            <p
              className="font-serif uppercase tracking-widest"
              style={{
                fontSize: 11,
                color: "#9B9086",
                letterSpacing: "0.25em",
              }}
            >
              nosso futuro ♡
            </p>
            <h2
              className="font-serif mt-1"
              style={{ fontSize: 28, color: "#433D37" }}
            >
              Coisas que ainda vamos fazer
            </h2>
            <div
              style={{
                width: 60,
                height: 1.5,
                background: "#D6A5A0",
                margin: "8px auto 0",
              }}
            />
          </Reveal>

          {/* Plan cards pinned */}
          <div className="plans-grid flex flex-wrap justify-center">
            {PLANS.map((p, i) => (
              <Reveal
                key={i}
                className="plan-card-wrap flex flex-col items-center"
                style={
                  {
                    "--plan-rotate": `${p.rotate}deg`,
                    "--plan-delay": `${i * 45}ms`,
                  } as CSSProperties
                }
              >
                <span className="plan-card-pin" aria-hidden="true" />
                <div className="plan-card">
                  <span className="plan-card-icon">
                    <PlanIcon name={p.icon} />
                  </span>
                  <span className="plan-card-label">{p.label}</span>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Handwritten note */}
          <Reveal className="mt-8 flex justify-center">
            <div className="plans-note">
              <span className="plans-note-tape" aria-hidden="true" />
              <svg
                viewBox="0 0 34 42"
                className="plans-note-balloon"
                aria-hidden="true"
              >
                <path
                  d="M17 3C8 3 4 10 6 18c2 7 11 13 11 13s9-6 11-13C30 10 26 3 17 3Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="m15 31 2 3 2-3M17 34c-2 3 3 4 0 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-script">sonhos, planos e nós</span>
            </div>
          </Reveal>

          <OrganicTrail variant="curl" className="mt-4" />
        </div>

        <div
          className="future-framed-note"
          aria-label="Bilhete com planos para o futuro"
        >
          <img
            src="/images/future-note-framed.png"
            alt="Bilhete manuscrito: Stuff I'm Going To Do"
            width={640}
            height={550}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>
      </TornPaper>

      <DriedBranch
        className="absolute pointer-events-none"
        style={{
          right: "3%",
          top: 20,
          width: 70,
          opacity: 0.4,
          transform: "rotate(15deg) scaleX(-1)",
        }}
      />
    </section>
  )
}

// ─── Wedding section ──────────────────────────────────────────────────────────

function WeddingSection() {
  return (
    <section id="casamento" className="relative py-16">
      <div className="mx-auto px-4" style={{ maxWidth: 860 }}>
        <Reveal className="text-center mb-10">
          <p
            className="font-serif uppercase tracking-widest"
            style={{ fontSize: 11, color: "#9B9086", letterSpacing: "0.25em" }}
          >
            nosso próximo capítulo
          </p>
          <h2
            className="font-serif mt-1"
            style={{ fontSize: 28, color: "#433D37" }}
          >
            Casamento Civil
          </h2>
          <div
            style={{
              width: 50,
              height: 1.5,
              background: "#D6A5A0",
              margin: "8px auto 0",
            }}
          />
        </Reveal>

        <div className="wedding-layout relative flex flex-col md:flex-row gap-6 items-start justify-center">
          {/* Map + pin */}
          <Reveal className="wedding-side-visual relative flex-shrink-0">
            <div className="wedding-map-piece relative">
              <MapFragment
                style={{
                  width: 300,
                  borderRadius: 4,
                  boxShadow: "2px 4px 12px rgba(0,0,0,0.1)",
                  transform: "rotate(-4deg)",
                }}
              />
              <div className="absolute" style={{ bottom: -10, right: 55 }}>
                <Compass size={65} style={{ opacity: 0.7 }} />
              </div>
            </div>
          </Reveal>

          {/* Ticket / ceremony card */}
          <Reveal
            className="wedding-ticket-wrap relative w-full md:flex-none"
            style={{ maxWidth: 520 }}
          >
            <div
              className="wedding-ticket"
              style={{
                background: "#FDFAF5",
                border: "2px dashed #C4B49A",
                padding: "24px 28px",
                boxShadow: "3px 5px 16px rgba(0,0,0,0.1)",
                position: "relative",
              }}
            >
              {/* Stamp overlay */}
              <Postmark
                text="EU VOU!"
                topText=""
                bottomText=""
                className="absolute wedding-rsvp-stamp stamp-reveal in-view"
                style={
                  {
                    top: 8,
                    right: 8,
                    width: 64,
                    "--stamp-rotate": "10deg",
                  } as CSSProperties
                }
              />
              <span
                className="wedding-spark wedding-spark-one"
                aria-hidden="true"
              >
                ♡
              </span>
              <span
                className="wedding-spark wedding-spark-two"
                aria-hidden="true"
              >
                ♡
              </span>
              <span
                className="wedding-spark wedding-spark-three"
                aria-hidden="true"
              >
                ♡
              </span>

              <p
                className="font-serif uppercase tracking-widest mb-2"
                style={{
                  fontSize: 10,
                  color: "#9B9086",
                  letterSpacing: "0.2em",
                }}
              >
                save the date
              </p>
              <h3
                className="font-script"
                style={{ fontSize: 30, color: "#433D37" }}
              >
                08 de setembro
              </h3>
              <p
                className="font-serif"
                style={{ fontSize: 14, color: "#716052" }}
              >
                de 2026
              </p>

              <div
                style={{ height: 1, background: "#D4C9A8", margin: "14px 0" }}
              />

              <div className="flex gap-6 flex-wrap">
                <div>
                  <p
                    className="font-sans uppercase tracking-widest"
                    style={{ fontSize: 9, color: "#9B9086" }}
                  >
                    horário
                  </p>
                  <p
                    className="font-serif"
                    style={{ fontSize: 16, color: "#433D37" }}
                  >
                    {siteConfig.time}
                  </p>
                </div>
                <div>
                  <p
                    className="font-sans uppercase tracking-widest"
                    style={{ fontSize: 9, color: "#9B9086" }}
                  >
                    local
                  </p>
                  <p
                    className="font-serif"
                    style={{ fontSize: 15, color: "#433D37" }}
                  >
                    {siteConfig.location.name}
                  </p>
                  {siteConfig.location.address && (
                    <p
                      className="font-sans"
                      style={{ fontSize: 12, color: "#9B9086" }}
                    >
                      {siteConfig.location.address}
                    </p>
                  )}
                </div>
              </div>

              <div
                style={{ height: 1, background: "#D4C9A8", margin: "14px 0" }}
              />

              <a
                href={siteConfig.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="photo-hover-lift inline-flex items-center gap-2 px-5 py-2 font-sans"
                style={{
                  background: "#B9CED8",
                  color: "#433D37",
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: "none",
                  border: "1px solid rgba(0,0,0,0.08)",
                  boxShadow: "1px 2px 6px rgba(0,0,0,0.1)",
                }}
              >
                <span className="wedding-map-button-icon" aria-hidden="true">
                  <NavIcon name="map" />
                </span>{" "}
                Como chegar
              </a>

              {/* Washi tape at top */}
              <WashiTape
                color="#E9D69B"
                width={80}
                rotate={-3}
                className="absolute wedding-ticket-tape"
                style={{ top: -10, left: 30 }}
              />

              <div
                className="wedding-photo-strip"
                aria-label="Tira de fotos dos noivos"
              >
                <span className="wedding-photo-clip" aria-hidden="true" />
                <img
                  src="/images/wedding-photobooth-strip.png"
                  alt="Três retratos em preto e branco de Deborah e João Filipe vestidos para o casamento"
                  width={896}
                  height={2048}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>
          </Reveal>
        </div>

        <OrganicTrail variant="wander" className="mt-7" />
      </div>

      <Gypsophila
        className="absolute pointer-events-none"
        style={{ left: "1%", bottom: 10, width: 90, opacity: 0.45 }}
      />
    </section>
  )
}

// ─── Gifts section ────────────────────────────────────────────────────────────

const MANUAL_RESERVATIONS_STORAGE_KEY = "wedding-manual-reservations-v2"

interface SavedManualReservation {
  publicToken: string
  giftId: string
  giftTitle: string
  guestName: string
  quantity: number
}

function loadManualReservations(): SavedManualReservation[] {
  if (typeof window === "undefined") return []
  try {
    const rawReservations = window.localStorage.getItem(
      MANUAL_RESERVATIONS_STORAGE_KEY,
    )
    if (!rawReservations) return []
    const reservations = JSON.parse(rawReservations) as SavedManualReservation[]
    if (!Array.isArray(reservations)) return []
    return reservations.filter(
      (reservation) =>
        typeof reservation.publicToken === "string" &&
        typeof reservation.giftId === "string" &&
        typeof reservation.giftTitle === "string" &&
        typeof reservation.guestName === "string" &&
        Number.isInteger(reservation.quantity),
    )
  } catch {
    return []
  }
}

function saveManualReservations(reservations: SavedManualReservation[]) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(
      MANUAL_RESERVATIONS_STORAGE_KEY,
      JSON.stringify(reservations),
    )
  } catch {
    // A reserva continua válida mesmo se o navegador bloquear o storage.
  }
}

function GiftCard({
  gift,
  reservation,
  isCancelling,
  onReserve,
  onCancel,
}: {
  gift: Gift
  reservation?: SavedManualReservation
  isCancelling: boolean
  onReserve: (gift: Gift) => void
  onCancel: (reservation: SavedManualReservation) => void
}) {
  const complete = gift.quotaReserved >= gift.quotaTotal
  const remaining = gift.quotaTotal - gift.quotaReserved
  return (
    <Reveal>
      <div
        className="gift-card relative flex flex-col p-4"
        style={{
          background: gift.paperColor,
          boxShadow: "2px 3px 10px rgba(0,0,0,0.1)",
          transform: `rotate(${Math.sin(gift.id.charCodeAt(0)) * 1.5}deg)`,
          width: 145,
          minHeight: 225,
          boxSizing: "border-box",
          border: "1px solid rgba(0,0,0,0.06)",
          opacity: complete ? 0.72 : 1,
        }}
      >
        {complete && (
          <div
            className="absolute inset-0 flex items-center justify-center z-10"
            style={{ pointerEvents: "none" }}
          >
            <span
              className="font-script"
              style={{
                fontSize: 20,
                color: "#A76F69",
                transform: "rotate(-12deg)",
              }}
            >
              cotas completas ♡
            </span>
          </div>
        )}
        <span style={{ fontSize: 28 }}>{gift.icon}</span>
        <h3
          className="font-serif mt-2"
          style={{ fontSize: 14, color: "#433D37" }}
        >
          {gift.title}
        </h3>
        <p
          className="font-sans mt-1"
          style={{ fontSize: 11, color: "#716052", lineHeight: 1.5, flex: 1 }}
        >
          {gift.description}
        </p>
        <p
          className="font-serif mt-3 text-center"
          style={{ fontSize: 17, color: "#51483F" }}
        >
          R$ {gift.quotaValue.toLocaleString("pt-BR")}
          <span
            className="font-script"
            style={{ display: "block", fontSize: 11, color: "#806F60" }}
          >
            por cota
          </span>
        </p>
        <div
          className="mt-2 flex flex-wrap justify-center gap-1"
          aria-label={
            complete
              ? `Todas as ${gift.quotaTotal} cotas foram escolhidas`
              : remaining === 1
                ? `Falta 1 cota de ${gift.quotaTotal}`
                : `Faltam ${remaining} cotas de ${gift.quotaTotal}`
          }
        >
          {Array.from({ length: gift.quotaTotal }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={`gift-quota-dot ${
                index < gift.quotaReserved ? "is-reserved" : ""
              }`}
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                border: "1px solid rgba(113, 96, 82, 0.45)",
                background:
                  index < gift.quotaReserved
                    ? "#D6A5A0"
                    : "rgba(253,250,245,0.58)",
              }}
            />
          ))}
        </div>
        <p
          className="font-script mt-1 text-center"
          style={{ fontSize: 13, color: "#806F60" }}
        >
          {complete
            ? "todas escolhidas"
            : remaining === 1
              ? `Falta 1 cota de ${gift.quotaTotal}`
              : `Faltam ${remaining} cotas de ${gift.quotaTotal}`}
        </p>
        {!complete && (
          <button
            type="button"
            onClick={() => onReserve(gift)}
            className="mt-3 photo-hover-lift font-sans text-xs px-3 py-1.5"
            style={{
              background: "#FAF6EE",
              border: "1px solid rgba(0,0,0,0.12)",
              color: "#433D37",
              cursor: "pointer",
              boxShadow: "1px 1px 4px rgba(0,0,0,0.08)",
              fontWeight: 600,
            }}
          >
            Comprar
          </button>
        )}
        {reservation && (
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => onCancel(reservation)}
            className="relative z-20 mt-2 font-sans px-2 py-1.5"
            style={{
              background: "rgba(253, 250, 245, 0.72)",
              border: "1px solid rgba(160, 82, 77, 0.28)",
              color: "#A0524D",
              cursor: isCancelling ? "wait" : "pointer",
              fontSize: 10,
              fontWeight: 600,
            }}
          >
            {isCancelling
              ? "Cancelando..."
              : `Cancelar minha reserva (${reservation.quantity})`}
          </button>
        )}
      </div>
    </Reveal>
  )
}

const ACTIVE_PIX_STORAGE_KEY = "wedding-active-pix-checkout-v2"
const CONFIRMED_PIX_QUOTAS_STORAGE_KEY = "wedding-confirmed-pix-quotas"

interface ActivePixSession {
  giftId: string
  guestName: string
  quantity: number
  checkout: PixCheckout
  achievementCounted?: boolean
}

function loadActivePixSession(): ActivePixSession | null {
  if (typeof window === "undefined") return null
  try {
    const rawSession = window.sessionStorage.getItem(ACTIVE_PIX_STORAGE_KEY)
    if (!rawSession) return null
    const session = JSON.parse(rawSession) as Partial<ActivePixSession>
    if (
      typeof session.giftId !== "string" ||
      typeof session.guestName !== "string" ||
      !Number.isInteger(session.quantity) ||
      !session.checkout ||
      typeof session.checkout.publicToken !== "string"
    )
      return null
    return session as ActivePixSession
  } catch {
    return null
  }
}

function saveActivePixSession(session: ActivePixSession | null) {
  if (typeof window === "undefined") return
  try {
    if (session)
      window.sessionStorage.setItem(
        ACTIVE_PIX_STORAGE_KEY,
        JSON.stringify(session),
      )
    else window.sessionStorage.removeItem(ACTIVE_PIX_STORAGE_KEY)
  } catch {
    // O checkout continua funcionando mesmo se o navegador bloquear o storage.
  }
}

function GiftReservationModal({
  gift,
  initialPixSession,
  onClose,
  onReserve,
  onCreatePix,
  onPaid,
}: {
  gift: Gift
  initialPixSession: ActivePixSession | null
  onClose: () => void
  onReserve: (quantity: number, guestName: string) => Promise<void>
  onCreatePix: (quantity: number, guestName: string) => Promise<PixCheckout>
  onPaid: (quantity: number, guestName: string) => void
}) {
  const remaining = gift.quotaTotal - gift.quotaReserved
  const restoredPix =
    initialPixSession?.giftId === gift.id ? initialPixSession : null
  const [quantity, setQuantity] = useState(restoredPix?.quantity ?? 1)
  const [guestName, setGuestName] = useState(restoredPix?.guestName ?? "")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMode, setSubmitMode] = useState<"pix" | "reserve" | null>(null)
  const [submitError, setSubmitError] = useState("")
  const [checkout, setCheckout] = useState<PixCheckout | null>(
    restoredPix?.checkout ?? null,
  )
  const [paymentStatus, setPaymentStatus] =
    useState<PixPaymentStatus>("pix_pending")
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [pixCopied, setPixCopied] = useState(false)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const paymentHandledRef = useRef(false)
  const canReserve =
    guestName.trim().length > 1 && remaining > 0 && !isSubmitting
  const canCreatePix = canReserve

  useEffect(() => {
    nameInputRef.current?.focus()
    const scrollPosition = window.scrollY
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleKeyDown)
    const previousOverflow = document.body.style.overflow
    const previousPosition = document.body.style.position
    const previousTop = document.body.style.top
    const previousWidth = document.body.style.width
    document.body.style.overflow = "hidden"
    document.body.style.position = "fixed"
    document.body.style.top = `-${scrollPosition}px`
    document.body.style.width = "100%"
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
      document.body.style.position = previousPosition
      document.body.style.top = previousTop
      document.body.style.width = previousWidth
      const previousScrollBehavior =
        document.documentElement.style.scrollBehavior
      document.documentElement.style.scrollBehavior = "auto"
      window.scrollTo(0, scrollPosition)
      requestAnimationFrame(() => {
        document.documentElement.style.scrollBehavior = previousScrollBehavior
      })
    }
  }, [onClose])

  useEffect(() => {
    if (!checkout || paymentStatus !== "pix_pending") return
    const updateCountdown = () => {
      const remainingSeconds = Math.max(
        0,
        Math.ceil((Date.parse(checkout.expiresAt) - Date.now()) / 1000),
      )
      setSecondsLeft(remainingSeconds)
      if (remainingSeconds === 0) setPaymentStatus("expired")
    }
    updateCountdown()
    const countdown = window.setInterval(updateCountdown, 1000)
    return () => window.clearInterval(countdown)
  }, [checkout, paymentStatus])

  useEffect(() => {
    if (!checkout || paymentStatus !== "pix_pending") return
    let active = true
    const checkPayment = async () => {
      try {
        const status = await giftService.checkPixStatus(checkout.publicToken)
        if (!active) return
        setPaymentStatus(status)
      } catch {
        // A próxima consulta automática tenta novamente sem interromper o checkout.
      }
    }
    void checkPayment()
    const poller = window.setInterval(() => void checkPayment(), 3000)
    return () => {
      active = false
      window.clearInterval(poller)
    }
  }, [checkout, guestName, onPaid, paymentStatus, quantity])

  useEffect(() => {
    if (paymentStatus !== "paid" || paymentHandledRef.current) return

    const confirmWhileVisible = () => {
      if (document.visibilityState !== "visible" || paymentHandledRef.current)
        return
      paymentHandledRef.current = true
      onPaid(quantity, guestName.trim())
    }

    confirmWhileVisible()
    document.addEventListener("visibilitychange", confirmWhileVisible)
    return () =>
      document.removeEventListener("visibilitychange", confirmWhileVisible)
  }, [guestName, onPaid, paymentStatus, quantity])

  const submitReserve = async () => {
    if (!canReserve) return
    setIsSubmitting(true)
    setSubmitMode("reserve")
    setSubmitError("")
    try {
      await onReserve(quantity, guestName.trim())
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Não foi possível concluir a reserva.",
      )
      setIsSubmitting(false)
      setSubmitMode(null)
    }
  }

  const submitPix = async () => {
    if (!canCreatePix) return
    setIsSubmitting(true)
    setSubmitMode("pix")
    setSubmitError("")
    try {
      const pixCheckout = await onCreatePix(quantity, guestName.trim())
      setCheckout(pixCheckout)
      setPaymentStatus("pix_pending")
      setSecondsLeft(
        Math.max(
          0,
          Math.ceil((Date.parse(pixCheckout.expiresAt) - Date.now()) / 1000),
        ),
      )
      setIsSubmitting(false)
      setSubmitMode(null)
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Não foi possível gerar o Pix.",
      )
      setIsSubmitting(false)
      setSubmitMode(null)
    }
  }

  const copyPix = async () => {
    if (!checkout) return
    try {
      await navigator.clipboard.writeText(checkout.copyPaste)
      setPixCopied(true)
      window.setTimeout(() => setPixCopied(false), 2200)
    } catch {
      setSubmitError(
        "Não foi possível copiar automaticamente. Selecione o código abaixo.",
      )
    }
  }

  const countdownLabel = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`
  const qrCodeSource = checkout
    ? checkout.qrCodeBase64.startsWith("data:")
      ? checkout.qrCodeBase64
      : `data:image/png;base64,${checkout.qrCodeBase64}`
    : ""

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{
        background: "rgba(67, 61, 55, 0.48)",
        backdropFilter: "blur(3px)",
      }}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-modal-title"
        className="gift-modal relative w-full px-6 py-7 text-center"
        style={{
          maxWidth: 430,
          background: "#FDFAF5",
          border: "2px dashed #C4B49A",
          boxShadow: "0 18px 55px rgba(51, 42, 35, 0.28)",
        }}
      >
        <WashiTape
          color="#E4BBB6"
          width={86}
          rotate={-2}
          className="absolute"
          style={{
            top: -10,
            left: "50%",
            transform: "translateX(-50%) rotate(-2deg)",
          }}
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute flex items-center justify-center"
          style={{
            top: 10,
            right: 12,
            width: 32,
            height: 32,
            color: "#716052",
            cursor: "pointer",
            fontSize: 23,
          }}
        >
          ×
        </button>

        {paymentStatus === "paid" ? (
          <>
            <span aria-hidden="true" style={{ fontSize: 42 }}>
              ✓
            </span>
            <p
              className="font-serif uppercase tracking-widest mt-2"
              style={{ fontSize: 9, color: "#728060", letterSpacing: "0.2em" }}
            >
              pagamento confirmado ♡
            </p>
            <h3
              id="gift-modal-title"
              className="font-serif mt-2"
              style={{ fontSize: 25, color: "#433D37" }}
            >
              Muito obrigada!
            </h3>
            <p
              className="font-script mt-3"
              style={{ fontSize: 18, color: "#806F60" }}
            >
              Seu Pix de R$ {checkout?.amount.toLocaleString("pt-BR")} chegou e
              o presente foi confirmado.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="photo-hover-lift mt-6 px-7 py-3 font-sans"
              style={{
                background: "#C4CFB3",
                border: "1px solid rgba(0,0,0,0.08)",
                color: "#433D37",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Concluir
            </button>
          </>
        ) : checkout ? (
          <>
            <span aria-hidden="true" style={{ fontSize: 34 }}>
              {gift.icon}
            </span>
            <p
              className="font-serif uppercase tracking-widest mt-2"
              style={{ fontSize: 9, color: "#9B9086", letterSpacing: "0.2em" }}
            >
              pague com pix ♡
            </p>
            <h3
              id="gift-modal-title"
              className="font-serif mt-1"
              style={{ fontSize: 22, color: "#433D37" }}
            >
              {gift.title}
            </h3>
            {paymentStatus === "pix_pending" ? (
              <>
                <p
                  className="font-script mt-1"
                  style={{ fontSize: 17, color: "#806F60" }}
                >
                  R$ {checkout.amount.toLocaleString("pt-BR")}
                </p>
                <img
                  src={qrCodeSource}
                  alt="QR Code Pix para pagamento"
                  className="mx-auto mt-4"
                  style={{
                    width: 205,
                    height: 205,
                    padding: 8,
                    background: "#fff",
                    border: "1px solid #D8CCB9",
                  }}
                />
                <button
                  type="button"
                  onClick={() => void copyPix()}
                  className="photo-hover-lift mt-4 w-full px-4 py-3 font-sans"
                  style={{
                    background: "#E4BBB6",
                    border: "1px solid rgba(0,0,0,0.08)",
                    color: "#433D37",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {pixCopied ? "Código copiado ♡" : "Copiar Pix copia e cola"}
                </button>
                <textarea
                  readOnly
                  value={checkout.copyPaste}
                  aria-label="Código Pix copia e cola"
                  className="mt-3 block w-full resize-none px-3 py-2 font-sans"
                  style={{
                    height: 58,
                    background: "#FAF6EE",
                    border: "1px solid #D8CCB9",
                    color: "#716052",
                    fontSize: 10,
                  }}
                />
                <p
                  aria-live="polite"
                  className="font-sans mt-3"
                  style={{ fontSize: 11, color: "#806F60" }}
                >
                  Aguardando confirmação do Asaas · expira em {countdownLabel}
                </p>
              </>
            ) : (
              <>
                <p
                  role="alert"
                  className="font-script mt-5"
                  style={{ fontSize: 18, color: "#A0524D" }}
                >
                  {paymentStatus === "expired"
                    ? "Este QR Code expirou."
                    : "Este pagamento não está mais disponível."}
                </p>
                <p
                  className="font-sans mt-2"
                  style={{ fontSize: 12, color: "#806F60" }}
                >
                  Feche esta janela e gere um novo Pix.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="photo-hover-lift mt-5 px-6 py-3 font-sans"
                  style={{
                    background: "#F3EBDD",
                    border: "1px solid #C4B49A",
                    color: "#433D37",
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Fechar
                </button>
              </>
            )}
            {submitError && (
              <p
                role="alert"
                className="font-sans mt-3"
                style={{ fontSize: 12, color: "#A0524D" }}
              >
                {submitError}
              </p>
            )}
          </>
        ) : (
          <>
            <span aria-hidden="true" style={{ fontSize: 34 }}>
              {gift.icon}
            </span>
            <p
              className="font-serif uppercase tracking-widest mt-2"
              style={{ fontSize: 9, color: "#9B9086", letterSpacing: "0.2em" }}
            >
              escolha seu presente ♡
            </p>
            <h3
              id="gift-modal-title"
              className="font-serif mt-1"
              style={{ fontSize: 24, color: "#433D37" }}
            >
              {gift.title}
            </h3>
            <p
              className="font-script mt-1"
              style={{ fontSize: 17, color: "#806F60" }}
            >
              R$ {gift.quotaValue.toLocaleString("pt-BR")} por cota
            </p>

            <label
              className="block mt-6 text-left font-sans"
              style={{ fontSize: 12, color: "#716052" }}
            >
              Seu nome
              <input
                ref={nameInputRef}
                type="text"
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
                placeholder="A quem devemos agradecer?"
                autoComplete="name"
                className="mt-1.5 block w-full px-3 py-2.5 outline-none"
                style={{
                  background: "#FAF6EE",
                  border: "1px solid #D8CCB9",
                  color: "#433D37",
                  fontSize: 14,
                }}
              />
            </label>

            <div className="mt-5">
              <p
                className="font-sans"
                style={{ fontSize: 12, color: "#716052" }}
              >
                Quantidade de cotas
              </p>
              <div className="mt-2 flex items-center justify-center gap-5">
                <button
                  type="button"
                  aria-label="Diminuir quantidade"
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  disabled={quantity === 1}
                  className="flex items-center justify-center font-serif"
                  style={{
                    width: 42,
                    height: 42,
                    border: "1px solid #C4B49A",
                    background: "#F3EBDD",
                    color: "#433D37",
                    fontSize: 24,
                    cursor: quantity === 1 ? "not-allowed" : "pointer",
                    opacity: quantity === 1 ? 0.45 : 1,
                  }}
                >
                  −
                </button>
                <output
                  className="font-serif"
                  style={{ minWidth: 40, fontSize: 30, color: "#433D37" }}
                >
                  {quantity}
                </output>
                <button
                  type="button"
                  aria-label="Aumentar quantidade"
                  onClick={() =>
                    setQuantity((current) => Math.min(remaining, current + 1))
                  }
                  disabled={quantity >= remaining}
                  className="flex items-center justify-center font-serif"
                  style={{
                    width: 42,
                    height: 42,
                    border: "1px solid #C4B49A",
                    background: "#F3EBDD",
                    color: "#433D37",
                    fontSize: 24,
                    cursor: quantity >= remaining ? "not-allowed" : "pointer",
                    opacity: quantity >= remaining ? 0.45 : 1,
                  }}
                >
                  +
                </button>
              </div>
              <p
                className="font-script mt-2"
                style={{ fontSize: 14, color: "#9B9086" }}
              >
                {remaining} cotas disponíveis
              </p>
              <p
                className="font-serif mt-2"
                style={{ fontSize: 18, color: "#51483F" }}
              >
                Total: R$ {(gift.quotaValue * quantity).toLocaleString("pt-BR")}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="reservation-action relative photo-hover-lift">
                <button
                  type="button"
                  disabled={!canReserve}
                  onClick={() => void submitReserve()}
                  className="w-full px-4 py-3 font-sans"
                  style={{
                    background: "#C4CFB3",
                    border: "1px solid rgba(0,0,0,0.08)",
                    color: "#433D37",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: canReserve ? "pointer" : "not-allowed",
                    opacity: canReserve ? 1 : 0.5,
                  }}
                >
                  {submitMode === "reserve" ? "Registrando..." : "Reservar"}
                </button>
                <button
                  type="button"
                  className="reservation-info-trigger absolute flex items-center justify-center"
                  aria-label="Como funciona a reserva?"
                  aria-describedby="reservation-cash-tooltip"
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="8" />
                    <path d="M10 9v5M10 6.2v.1" />
                  </svg>
                </button>
                <span
                  id="reservation-cash-tooltip"
                  role="tooltip"
                  className="reservation-tooltip font-script"
                >
                  Vou pagar em dinheiro que nem os Incas e Astecas mesmo
                </span>
              </div>
              <button
                type="button"
                disabled={!canCreatePix}
                onClick={() => void submitPix()}
                className="photo-hover-lift px-4 py-3 font-sans"
                style={{
                  background: "#E4BBB6",
                  border: "1px solid rgba(0,0,0,0.08)",
                  color: "#433D37",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: canCreatePix ? "pointer" : "not-allowed",
                  opacity: canCreatePix ? 1 : 0.5,
                }}
              >
                {submitMode === "pix" ? "Gerando Pix..." : "Pagar com Pix"}
              </button>
            </div>
            {!guestName.trim() && !submitError && (
              <p
                className="font-script mt-3"
                style={{ fontSize: 13, color: "#A76F69" }}
              >
                Digite seu nome para continuar.
              </p>
            )}
            {submitError && (
              <p
                role="alert"
                className="font-sans mt-3"
                style={{ fontSize: 12, color: "#A0524D" }}
              >
                {submitError}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}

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

function BalloonCelebration({
  onComplete,
  onBalloonPop,
}: {
  onComplete: () => void
  onBalloonPop: (balloonId: string) => void
}) {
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
    onBalloonPop(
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
          aria-label={`Estourar balão da comemoração ${index + 1}`}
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

function StoreIcon({ id }: { id: string }) {
  const shared = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  }

  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" {...shared}>
      {id === "amazon" && (
        <>
          <path d="m7 14 15-7 15 7-15 8Z" />
          <path d="M7 14v18l15 7 15-7V14M22 22v17" />
          <path d="m14 11 15 8M27 18l4-2M12 29c5 4 14 5 20 1" />
          <path d="m29 29 3 1-2 3" />
        </>
      )}
      {id === "camicado" && (
        <>
          <circle cx="17" cy="24" r="10" />
          <circle cx="17" cy="24" r="6.2" />
          <path d="M30 15h8v9c0 4-1.8 6-4 6s-4-2-4-6Z" />
          <path d="M34 30v7M30 38h8M30 20h8" />
          <path d="M7 37h19" opacity="0.65" />
        </>
      )}
      {id === "etna" && (
        <>
          <path d="M9 22c0-4 3-7 7-7h12c4 0 7 3 7 7v13H9Z" />
          <path d="M5 25c0-3 4-4 6-2 1 1 1 3 1 5v7h20v-7c0-2 0-4 1-5 2-2 6-1 6 2v12H5Z" />
          <path d="M10 37v3M34 37v3M15 20h14" />
          <path d="M22 15V9M19 9h6M20 6h4" />
        </>
      )}
    </svg>
  )
}

function StoreCard({ store }: { store: typeof giftStores[0] }) {
  const rotate =
    store.id === "amazon" ? -1.2 : store.id === "camicado" ? 0.8 : -0.5
  return (
    <Reveal
      className="store-card-wrap"
      style={{ "--store-rotate": `${rotate}deg` } as CSSProperties}
    >
      <a
        href={store.url}
        target="_blank"
        rel="noopener noreferrer"
        className="store-card no-underline"
      >
        <span className="store-card-pin" aria-hidden="true" />
        <span className="store-card-icon">
          <StoreIcon id={store.id} />
        </span>
        <span className="store-card-name">{store.name}</span>
        <span className="store-card-description">{store.description}</span>
        <span className="store-card-cta">
          Ver nossa lista <span aria-hidden="true">→</span>
        </span>
      </a>
    </Reveal>
  )
}

function QuotaConfirmation({
  reservations,
  pixNotice,
}: {
  reservations: SavedManualReservation[]
  pixNotice?: string
}) {
  const notices = [
    ...reservations.map(
      (reservation) =>
        `${reservation.guestName}, sua reserva de ${reservation.quantity} ${
          reservation.quantity === 1
            ? "cota foi confirmada"
            : "cotas foram confirmadas"
        } em “${reservation.giftTitle}” ♡`,
    ),
    ...(pixNotice ? [pixNotice] : []),
  ]

  if (notices.length === 0) return null

  return (
    <Reveal className="mx-auto mb-10" style={{ maxWidth: 650 }}>
      <div
        className="quota-confirmation-card relative px-6 py-5 text-center"
        role="status"
        aria-live="polite"
        style={{
          background: "#F4F0E3",
          border: "1px solid rgba(137, 145, 115, 0.38)",
          boxShadow: "2px 5px 16px rgba(0,0,0,0.08)",
          transform: "rotate(0.6deg)",
        }}
      >
        <WashiTape
          color="#C4CFB3"
          width={76}
          rotate={2}
          className="absolute"
          style={{
            top: -9,
            left: "50%",
            transform: "translateX(-50%) rotate(2deg)",
          }}
        />
        <span aria-hidden="true" style={{ fontSize: 28 }}>
          💌
        </span>
        <p
          className="font-serif uppercase tracking-widest mt-1"
          style={{ fontSize: 9, color: "#7E776B", letterSpacing: "0.2em" }}
        >
          presente confirmado ♡
        </p>
        <div className="mt-2 flex flex-col gap-2">
          {notices.map((notice, index) => (
            <p
              key={`${notice}-${index}`}
              className="font-script"
              style={{ fontSize: 17, color: "#8F625E", lineHeight: 1.45 }}
            >
              {notice}
            </p>
          ))}
        </div>
        <p
          className="font-sans mt-2"
          style={{ fontSize: 11, color: "#80766C" }}
        >
          Obrigada por fazer parte dos nossos planos!
        </p>
      </div>
    </Reveal>
  )
}

function CancelReservationDialog({
  reservation,
  isCancelling,
  error,
  onClose,
  onConfirm,
}: {
  reservation: SavedManualReservation
  isCancelling: boolean
  error: string
  onClose: () => void
  onConfirm: () => void
}) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isCancelling) onClose()
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isCancelling, onClose])

  return (
    <div
      className="fixed inset-0 z-[180] flex items-center justify-center p-4"
      style={{
        background: "rgba(67, 61, 55, 0.48)",
        backdropFilter: "blur(3px)",
      }}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isCancelling) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-reservation-title"
        aria-describedby="cancel-reservation-description"
        className="gift-modal relative w-full px-7 py-8 text-center"
        style={{
          maxWidth: 390,
          background: "#FDFAF5",
          border: "2px dashed #C4B49A",
          boxShadow: "0 18px 55px rgba(51, 42, 35, 0.28)",
          transform: "rotate(-0.4deg)",
        }}
      >
        <WashiTape
          color="#E4BBB6"
          width={82}
          rotate={-2}
          className="absolute"
          style={{
            top: -10,
            left: "50%",
            transform: "translateX(-50%) rotate(-2deg)",
          }}
        />
        <span aria-hidden="true" style={{ fontSize: 34 }}>
          💌
        </span>
        <p
          className="font-serif uppercase tracking-widest mt-2"
          style={{ fontSize: 9, color: "#9B9086", letterSpacing: "0.2em" }}
        >
          desfazer reserva?
        </p>
        <h3
          id="cancel-reservation-title"
          className="font-serif mt-2"
          style={{ fontSize: 24, color: "#433D37" }}
        >
          {reservation.giftTitle}
        </h3>
        <p
          id="cancel-reservation-description"
          className="font-script mt-3"
          style={{ fontSize: 18, color: "#806F60", lineHeight: 1.45 }}
        >
          Cancelar {reservation.quantity}{" "}
          {reservation.quantity === 1 ? "cota reservada" : "cotas reservadas"}?
        </p>
        <p
          className="font-sans mt-2"
          style={{ fontSize: 11, color: "#9B9086" }}
        >
          As cotas voltarão a ficar disponíveis para outras pessoas.
        </p>
        {error && (
          <p
            role="alert"
            className="font-sans mt-3"
            style={{ fontSize: 12, color: "#A0524D" }}
          >
            {error}
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={isCancelling}
            onClick={onClose}
            className="photo-hover-lift px-4 py-3 font-sans"
            style={{
              background: "#C4CFB3",
              border: "1px solid rgba(0,0,0,0.08)",
              color: "#433D37",
              cursor: isCancelling ? "not-allowed" : "pointer",
              opacity: isCancelling ? 0.55 : 1,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Manter reserva
          </button>
          <button
            type="button"
            disabled={isCancelling}
            onClick={onConfirm}
            className="photo-hover-lift px-4 py-3 font-sans"
            style={{
              background: "#E4BBB6",
              border: "1px solid rgba(0,0,0,0.08)",
              color: "#7F4642",
              cursor: isCancelling ? "wait" : "pointer",
              opacity: isCancelling ? 0.7 : 1,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {isCancelling ? "Cancelando..." : "Cancelar reserva"}
          </button>
        </div>
      </div>
    </div>
  )
}

function PixCard() {
  const [copied, setCopied] = useState(false)
  const [qrCodeUnavailable, setQrCodeUnavailable] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(siteConfig.pix.key).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <Reveal className="mx-auto" style={{ maxWidth: 690 }}>
      <div
        className="pix-card relative px-6 py-7"
        style={{
          background: "#FDFAF5",
          border: "2px dashed #C4B49A",
          boxShadow: "2px 5px 18px rgba(0,0,0,0.1)",
          transform: "rotate(-1deg)",
        }}
      >
        <WashiTape
          color="#E4BBB6"
          width={80}
          rotate={-2}
          className="absolute"
          style={{
            top: -10,
            left: "50%",
            transform: "translateX(-50%) rotate(-2deg)",
          }}
        />
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="pix-qr-frame flex-shrink-0" style={{ width: 150 }}>
            {!qrCodeUnavailable ? (
              <img
                src={siteConfig.pix.qrCodeImage}
                alt={`QR Code do Pix de ${siteConfig.pix.name}`}
                width={150}
                height={150}
                loading="lazy"
                onError={() => setQrCodeUnavailable(true)}
                style={{
                  display: "block",
                  width: "100%",
                  aspectRatio: "1",
                  objectFit: "contain",
                  background: "#FFFFFF",
                  padding: 8,
                  border: "1px solid #D8CCB9",
                }}
              />
            ) : (
              <div
                className="pix-qr-placeholder flex flex-col items-center justify-center"
                aria-label="Imagem do QR Code ainda não configurada"
                style={{
                  width: "100%",
                  aspectRatio: "1",
                  background: "#F8F3EA",
                  border: "1px dashed #C4B49A",
                  color: "#8C8176",
                }}
              >
                <span aria-hidden="true" style={{ fontSize: 30 }}>
                  ⌗
                </span>
                <span
                  className="font-serif uppercase"
                  style={{ fontSize: 9, letterSpacing: "0.16em" }}
                >
                  QR Code Pix
                </span>
              </div>
            )}
            <p
              className="font-script mt-1 text-center"
              style={{ fontSize: 12, color: "#9B9086" }}
            >
              aponte a câmera ♡
            </p>
          </div>

          <div className="flex-1 min-w-0">
            <p
              className="font-serif uppercase tracking-widest"
              style={{ fontSize: 9, color: "#9B9086", letterSpacing: "0.2em" }}
            >
              presente em valor livre ♡
            </p>
            <h3
              className="font-script mt-1"
              style={{ fontSize: 23, color: "#433D37" }}
            >
              Quer contribuir com outro valor?
            </h3>
            <p
              className="font-sans mt-2"
              style={{ fontSize: 12, color: "#716052", lineHeight: 1.55 }}
            >
              Caso queira contribuir com algum outro valor, use o QR Code ou
              copie a chave Pix. Todo carinho será muito bem-vindo!
            </p>
            <div
              className="pix-key-note mt-4 px-3 py-2.5"
              style={{
                background: "#F8F3EA",
                border: "1px solid rgba(196,180,154,0.58)",
              }}
            >
              <span
                className="font-sans block"
                style={{
                  fontSize: 9,
                  color: "#9B9086",
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                }}
              >
                Pix para
              </span>
              <span
                className="font-serif block mt-0.5"
                style={{ fontSize: 14, color: "#433D37" }}
              >
                {siteConfig.pix.name}
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="photo-hover-lift font-sans mt-3 py-2.5 px-4"
              style={{
                background: copied ? "#C4CFB3" : "#E4BBB6",
                border: "1px solid rgba(0,0,0,0.08)",
                color: "#433D37",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 13,
                transition: "background 0.3s ease",
                boxShadow: "1px 2px 6px rgba(0,0,0,0.08)",
                whiteSpace: "nowrap",
              }}
            >
              {copied ? "Chave copiada ♡" : "Copiar chave Pix"}
            </button>
          </div>
        </div>
      </div>
    </Reveal>
  )
}

function GiftsSection({
  onGenerousGift,
  onBalloonPop,
}: {
  onGenerousGift: () => void
  onBalloonPop: (balloonId: string) => void
}) {
  const [gifts, setGifts] = useState<Gift[]>(defaultGifts)
  const [giftSort, setGiftSort] = useState<
    "default" | "alphabetical" | "price-asc" | "price-desc"
  >("default")
  const [manualReservations, setManualReservations] = useState<
    SavedManualReservation[]
  >(() => loadManualReservations())
  const [cancellingReservationToken, setCancellingReservationToken] = useState<
    string | null
  >(null)
  const [reservationPendingCancellation, setReservationPendingCancellation] =
    useState<SavedManualReservation | null>(null)
  const [cancelDialogError, setCancelDialogError] = useState("")
  const [quotaNotice, setQuotaNotice] = useState("")
  const [quotaError, setQuotaError] = useState("")
  const [activePixSession, setActivePixSession] =
    useState<ActivePixSession | null>(() => loadActivePixSession())
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(
    () => loadActivePixSession()?.giftId ?? null,
  )
  const [celebrationId, setCelebrationId] = useState(0)
  const [confirmedPixQuotas, setConfirmedPixQuotas] = useState(() => {
    if (typeof window === "undefined") return 0
    const storedQuantity = Number(
      window.localStorage.getItem(CONFIRMED_PIX_QUOTAS_STORAGE_KEY),
    )
    return Number.isInteger(storedQuantity) && storedQuantity > 0
      ? storedQuantity
      : 0
  })
  const selectedGift = gifts.find((gift) => gift.id === selectedGiftId) ?? null
  const sortedGifts =
    giftSort === "default"
      ? gifts
      : [...gifts].sort((firstGift, secondGift) => {
          if (giftSort === "alphabetical") {
            return firstGift.title.localeCompare(secondGift.title, "pt-BR", {
              sensitivity: "base",
            })
          }
          const priceDifference =
            giftSort === "price-asc"
              ? firstGift.quotaValue - secondGift.quotaValue
              : secondGift.quotaValue - firstGift.quotaValue
          return (
            priceDifference ||
            firstGift.title.localeCompare(secondGift.title, "pt-BR", {
              sensitivity: "base",
            })
          )
        })

  const closeGiftModal = useCallback(() => {
    saveActivePixSession(null)
    setActivePixSession(null)
    setSelectedGiftId(null)
  }, [])
  const clearCelebration = useCallback(() => setCelebrationId(0), [])

  useEffect(() => {
    let active = true
    void giftService
      .getAll()
      .then((freshGifts) => {
        if (active) setGifts(freshGifts)
      })
      .catch((error) => {
        if (active)
          setQuotaError(
            error instanceof Error
              ? error.message
              : "Não foi possível atualizar as cotas.",
          )
      })
    const unsubscribe = giftService.subscribe((freshGifts) => {
      if (active) setGifts(freshGifts)
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    const manualQuotaTotal = manualReservations.reduce(
      (total, reservation) => total + reservation.quantity,
      0,
    )
    if (manualQuotaTotal + confirmedPixQuotas >= 3) onGenerousGift()
  }, [confirmedPixQuotas, manualReservations, onGenerousGift])

  const handleReserve = useCallback(
    async (quantity: number, guestName: string) => {
      if (!selectedGift) return
      const result = await giftService.reserve(
        selectedGift.id,
        quantity,
        guestName,
      )
      const reservation: SavedManualReservation = {
        publicToken: result.publicToken,
        giftId: selectedGift.id,
        giftTitle: selectedGift.title,
        guestName,
        quantity,
      }
      setManualReservations((current) => {
        const updated = [...current, reservation]
        saveManualReservations(updated)
        return updated
      })
      setGifts(result.gifts)
      setQuotaNotice("")
      setQuotaError("")
      setCelebrationId((current) => current + 1)
      setSelectedGiftId(null)
    },
    [selectedGift],
  )

  const handleCancelReservation = useCallback(async () => {
    const reservation = reservationPendingCancellation
    if (!reservation) return
    setCancellingReservationToken(reservation.publicToken)
    setQuotaError("")
    setCancelDialogError("")
    try {
      const freshGifts = await giftService.cancelReservation(
        reservation.publicToken,
      )
      setGifts(freshGifts)
      setManualReservations((current) => {
        const updated = current.filter(
          (item) => item.publicToken !== reservation.publicToken,
        )
        saveManualReservations(updated)
        return updated
      })
      setQuotaNotice("")
      setReservationPendingCancellation(null)
    } catch (error) {
      setCancelDialogError(
        error instanceof Error
          ? error.message
          : "Não foi possível cancelar a reserva.",
      )
    } finally {
      setCancellingReservationToken(null)
    }
  }, [reservationPendingCancellation])

  const closeCancelDialog = useCallback(() => {
    if (cancellingReservationToken) return
    setReservationPendingCancellation(null)
    setCancelDialogError("")
  }, [cancellingReservationToken])

  const handleCreatePix = useCallback(
    async (quantity: number, guestName: string) => {
      if (!selectedGift)
        throw new Error("Escolha novamente o presente para gerar o Pix.")
      const checkout = await giftService.createPix(
        selectedGift.id,
        quantity,
        guestName,
      )
      const session = { giftId: selectedGift.id, guestName, quantity, checkout }
      saveActivePixSession(session)
      setActivePixSession(session)
      return checkout
    },
    [selectedGift],
  )

  const handlePixPaid = useCallback(
    (quantity: number, guestName: string) => {
      if (!selectedGift) return
      if (!activePixSession?.achievementCounted) {
        setConfirmedPixQuotas((current) => {
          const updated = current + quantity
          window.localStorage.setItem(
            CONFIRMED_PIX_QUOTAS_STORAGE_KEY,
            String(updated),
          )
          return updated
        })
        if (activePixSession) {
          const countedSession = {
            ...activePixSession,
            achievementCounted: true,
          }
          saveActivePixSession(countedSession)
          setActivePixSession(countedSession)
        }
      }
      setQuotaNotice(
        `${guestName}, seu Pix referente a ${quantity} ${
          quantity === 1 ? "cota foi confirmado" : "cotas foi confirmado"
        } em “${selectedGift.title}” ♡`,
      )
      setQuotaError("")
      setCelebrationId((current) => current + 1)
      void giftService
        .getAll()
        .then(setGifts)
        .catch(() => {})
    },
    [activePixSession, selectedGift],
  )

  return (
    <section id="presentes" className="relative py-16">
      <TornPaper color="#F0EAE0">
        <div className="mx-auto py-10 px-4" style={{ maxWidth: 860 }}>
          <Reveal className="text-center mb-10">
            <p
              className="font-serif uppercase tracking-widest"
              style={{
                fontSize: 11,
                color: "#9B9086",
                letterSpacing: "0.25em",
              }}
            >
              com carinho ♡
            </p>
            <h2
              className="font-serif mt-1"
              style={{ fontSize: 28, color: "#433D37" }}
            >
              Lista de Presentes
            </h2>
            <div
              style={{
                width: 50,
                height: 1.5,
                background: "#D6A5A0",
                margin: "8px auto 0",
              }}
            />
            <p
              className="font-sans mt-3"
              style={{ fontSize: 13, color: "#9B9086" }}
            >
              Ter vocês ao nosso lado já é o nosso maior presente.
              <br />
              Mas, para quem quiser nos presentear com algo especial, deixamos
              algumas ideias por aqui ♡
            </p>
          </Reveal>

          {/* Store links */}
          <section id="lojas">
            <Reveal className="text-center mb-8">
              <p
                className="font-serif uppercase tracking-widest"
                style={{
                  fontSize: 10,
                  color: "#9B9086",
                  letterSpacing: "0.22em",
                }}
              >
                para o nosso lar ♡
              </p>
              <h3
                className="font-serif mt-1"
                style={{ fontSize: 25, color: "#433D37" }}
              >
                Nossas listas em lojas
              </h3>
              <div
                style={{
                  width: 46,
                  height: 1.5,
                  background: "#D6A5A0",
                  margin: "8px auto 0",
                }}
              />
            </Reveal>
            <div className="stores-grid flex flex-wrap justify-center mb-14">
              {giftStores.map((s) => (
                <StoreCard key={s.id} store={s} />
              ))}
            </div>
          </section>

          <OrganicTrail variant="curl" className="mb-9" />

          {/* Gift quotas connected to Pix */}
          <div className="gift-list-toolbar mb-7">
            <h3
              className="font-script text-center"
              style={{ fontSize: 22, color: "#716052" }}
            >
              Ou... contribua com alguma causa
            </h3>
            <div className="gift-sort-wrap">
              <label className="sr-only" htmlFor="gift-sort">
                Ordenar presentes
              </label>
              <div className="gift-sort-field">
                <select
                  id="gift-sort"
                  className="gift-sort-select font-sans"
                  value={giftSort}
                  onChange={(event) =>
                    setGiftSort(
                      event.target.value as
                        | "default"
                        | "alphabetical"
                        | "price-asc"
                        | "price-desc",
                    )
                  }
                >
                  <option value="default">Ordem da lista</option>
                  <option value="alphabetical">Ordem alfabética</option>
                  <option value="price-asc">Menor preço</option>
                  <option value="price-desc">Maior preço</option>
                </select>
                <span className="gift-sort-chevron" aria-hidden="true">
                  ⌄
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 justify-center mb-10">
            {sortedGifts.map((g) => (
              <GiftCard
                key={g.id}
                gift={g}
                reservation={manualReservations.find(
                  (reservation) => reservation.giftId === g.id,
                )}
                isCancelling={manualReservations.some(
                  (reservation) =>
                    reservation.giftId === g.id &&
                    reservation.publicToken === cancellingReservationToken,
                )}
                onReserve={(gift) => setSelectedGiftId(gift.id)}
                onCancel={(reservation) => {
                  setCancelDialogError("")
                  setReservationPendingCancellation(reservation)
                }}
              />
            ))}
          </div>

          {quotaError && (
            <p
              role="alert"
              className="font-sans mx-auto mb-8 text-center"
              style={{ maxWidth: 650, fontSize: 12, color: "#A0524D" }}
            >
              {quotaError}
            </p>
          )}

          {(manualReservations.length > 0 || quotaNotice) && (
            <QuotaConfirmation
              reservations={manualReservations}
              pixNotice={quotaNotice}
            />
          )}

          <div id="pix" className="mb-14 scroll-mt-6">
            <PixCard />
          </div>
        </div>
      </TornPaper>

      <Gypsophila
        className="absolute pointer-events-none"
        style={{
          right: "2%",
          bottom: 30,
          width: 85,
          opacity: 0.4,
          transform: "rotate(12deg)",
        }}
      />
      <SmallFlower
        color="#D6A5A0"
        className="absolute pointer-events-none"
        style={{ left: "4%", top: 60, width: 30, opacity: 0.35 }}
      />
      {selectedGift && (
        <GiftReservationModal
          gift={selectedGift}
          initialPixSession={activePixSession}
          onClose={closeGiftModal}
          onReserve={handleReserve}
          onCreatePix={handleCreatePix}
          onPaid={handlePixPaid}
        />
      )}
      {reservationPendingCancellation && (
        <CancelReservationDialog
          reservation={reservationPendingCancellation}
          isCancelling={
            cancellingReservationToken ===
            reservationPendingCancellation.publicToken
          }
          error={cancelDialogError}
          onClose={closeCancelDialog}
          onConfirm={() => void handleCancelReservation()}
        />
      )}
      {celebrationId > 0 && (
        <BalloonCelebration
          key={celebrationId}
          onComplete={clearCelebration}
          onBalloonPop={onBalloonPop}
        />
      )}
    </section>
  )
}

// ─── Closing section ──────────────────────────────────────────────────────────

function ClosingSection() {
  return (
    <section className="relative py-20 text-center">
      <div className="mx-auto px-4" style={{ maxWidth: 600 }}>
        <Gypsophila
          className="mx-auto mb-4"
          style={{ width: 100, opacity: 0.55 }}
        />

        <Reveal>
          <p className="font-script" style={{ fontSize: 42, color: "#433D37" }}>
            E a aventura continua...
          </p>
          <p
            className="font-serif mt-3"
            style={{ fontSize: 16, color: "#9B9086", fontStyle: "italic" }}
          >
            O melhor ainda está por vir. ♡
          </p>
          <p
            className="font-sans mt-2"
            style={{ fontSize: 12, color: "#C4B49A", letterSpacing: "0.15em" }}
          >
            {siteConfig.couple.bride} & {siteConfig.couple.groom} ·{" "}
            {siteConfig.date}
          </p>
        </Reveal>

        <Reveal className="mt-10 flex justify-center">
          <img
            src="/images/closing-adventure-watercolor.png"
            alt="Deborah e João Filipe caminhando juntos entre montanhas"
            className="closing-adventure-image"
            loading="lazy"
            decoding="async"
          />
        </Reveal>

        {/* Route going off page */}
        <DottedRoute
          d="M300,10 C350,5 400,20 500,5 C600,-5 700,10 850,0"
          width="100%"
          height={30}
          className="mt-8"
          style={{ opacity: 0.3 }}
        />
      </div>

      <SmallFlower
        color="#B9CED8"
        className="absolute pointer-events-none"
        style={{
          left: "8%",
          top: 40,
          width: 34,
          opacity: 0.3,
          transform: "rotate(-20deg)",
        }}
      />
      <SmallFlower
        color="#E9D69B"
        className="absolute pointer-events-none"
        style={{
          right: "8%",
          top: 50,
          width: 28,
          opacity: 0.3,
          transform: "rotate(25deg)",
        }}
      />
    </section>
  )
}

// ─── Easter eggs ─────────────────────────────────────────────────────────────

const EASTER_EGG_STORAGE_KEY = "wedding-easter-eggs-found"
const ACTIVE_TIME_STORAGE_KEY = "wedding-active-seconds"
const THEME_TOGGLE_STORAGE_KEY = "wedding-theme-toggle-count"
const ADVENTURE_PHOTOS_STORAGE_KEY = "wedding-adventure-photos-clicked"
const BALLOONS_STORAGE_KEY = "wedding-balloons-popped"
const GENEROUS_FRIEND_STORAGE_KEY = "wedding-generous-friend-unlocked"

const easterEggs = [
  {
    id: "contemplative",
    title: "Visitante Contemplativo",
    icon: "⏳",
    accent: "#D6A5A0",
    tape: "#E4BBB6",
    message:
      "Cinco minutos?! Você parou mesmo para apreciar o trabalho da noiva dev. Isso merece uma recompensa! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
  {
    id: "theme-tester",
    title: "Fiscal de Tema",
    icon: "◐",
    accent: "#91A9B2",
    tape: "#B9CED8",
    message:
      "A noiva dev preparou dois temas e você fez questão de testar os dois. Várias vezes. Sua dedicação aos testes de qualidade será recompensada! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo adocicado.",
  },
  {
    id: "twilight",
    title: "Criatura do Crepúsculo",
    icon: "☾",
    accent: "#8F869F",
    tape: "#B8AEC7",
    message:
      "O que você está fazendo acordado a essa hora? Enquanto quase todo mundo dormia, você encontrou um segredo escondido na madrugada. Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
  {
    id: "desktop",
    title: "Convidado de Tela Grande",
    icon: "⌨",
    accent: "#91A9B2",
    tape: "#B9CED8",
    message:
      "Olha só, alguém veio apreciar o site em toda a sua glória e em tela grande! A noiva dev agradece. Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo adocicado.",
  },
  {
    id: "fast-deploy",
    title: "Mais Rápido que o Deploy",
    icon: "⚡",
    accent: "#C99B52",
    tape: "#E9D69B",
    message:
      "Eita, mas peraí… você é bem pontual, hein? Abriu o site nos primeiros dez minutos — mais rápido que muito deploy por aí! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
  {
    id: "adventures",
    title: "Fiscal das Aventuras",
    icon: "⌁",
    accent: "#8E9A7B",
    tape: "#C4CFB3",
    message:
      "Você não veio só pelo convite: abriu as fotos e foi investigar nossas aventuras. A curiosidade será devidamente recompensada! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar uma foto Polaroid com quem você quiser.",
  },
  {
    id: "balloons",
    title: "Inimigo dos Balões",
    icon: "🎈",
    accent: "#D69A93",
    tape: "#E4BBB6",
    message:
      "Você viu uma decoração bonitinha. Seu cérebro viu três alvos. Parabéns: sua vontade de destruir balões será recompensada! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
  {
    id: "listener",
    title: "Ouvinte de Carteirinha",
    icon: "♫",
    accent: "#C99B52",
    tape: "#E9D69B",
    message:
      "Você ouviu a música inteira, sem pausar e sem pular! Definitivamente entrou no clima da festa. Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
] as const

const generousFriendAchievement = {
  id: "generous-friend",
  title: "Amigo(a) Rico(a)",
  icon: "💸",
  accent: "#C99B52",
  tape: "#E9D69B",
  message:
    "Três cotas ou mais?! Temos uma pessoa de posses entre os convidados! Você foi oficialmente promovido(a) a Amigo(a) Rico(a). Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo adocicado.",
} as const

type EasterEggId = (typeof easterEggs)[number]["id"]
type EasterEgg = (typeof easterEggs)[number]
type RewardContent = EasterEgg | typeof generousFriendAchievement
type RewardCodeState =
  | ({ status: "ready" } & Pick<
      RewardRegistration,
      "visitorCode" | "rewardCode"
    >)
  | { status: "loading" | "error" }
const easterEggIds: ReadonlySet<string> = new Set(
  easterEggs.map((easterEgg) => easterEgg.id),
)

function readStoredStringSet(key: string) {
  if (typeof window === "undefined") return new Set<string>()
  try {
    const stored = JSON.parse(window.localStorage.getItem(key) ?? "[]")
    return new Set<string>(Array.isArray(stored) ? stored : [])
  } catch {
    return new Set<string>()
  }
}

function RewardModal({
  reward,
  isEasterEgg,
  codeState,
  onRetryCode,
  onClose,
}: {
  reward: RewardContent
  isEasterEgg: boolean
  codeState?: RewardCodeState
  onRetryCode: () => void
  onClose: () => void
}) {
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
          aria-label="Fechar conquista"
        >
          ×
        </button>

        <span className="easter-egg-preview-kicker font-sans">
          {isEasterEgg ? "easter egg encontrado" : "conquista desbloqueada"}
        </span>
        <div className="easter-egg-preview-icon" aria-hidden="true">
          {reward.icon}
        </div>
        <p className="easter-egg-preview-reveal font-script">
          {isEasterEgg
            ? "Tcharam! Você encontrou um easter egg!"
            : "Tcharam! A generosidade foi detectada!"}
        </p>
        <h2
          id="reward-modal-title"
          className="easter-egg-preview-title font-serif"
        >
          {reward.title}
        </h2>
        <span className="easter-egg-preview-divider" aria-hidden="true">
          ♡
        </span>
        <p
          id="reward-modal-message"
          className="easter-egg-preview-message font-sans"
        >
          {reward.message}
        </p>
        <div
          className={`easter-egg-reward-code font-sans is-${codeState?.status ?? "loading"}`}
          aria-live="polite"
        >
          {codeState?.status === "ready" ? (
            <>
              <span>Código do mimo</span>
              <strong>{codeState.rewardCode}</strong>
              <small>Código do visitante: {codeState.visitorCode}</small>
            </>
          ) : codeState?.status === "error" ? (
            <span>
              Não conseguimos gerar seu código. Tente novamente sem fechar esta
              tela.
            </span>
          ) : (
            <span>Preparando seu código secreto…</span>
          )}
        </div>
        <button
          ref={actionButtonRef}
          type="button"
          className="easter-egg-modal-action font-script"
          aria-disabled={!codeState || codeState.status === "loading"}
          onClick={() => {
            if (!codeState || codeState.status === "loading") return
            if (codeState.status === "error") {
              onRetryCode()
              return
            }
            onClose()
          }}
        >
          {!codeState || codeState.status === "loading"
            ? "Gerando meu código…"
            : codeState.status === "error"
              ? "Tentar gerar meu código"
              : "Já tirei meu print ♡"}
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

// ─── Audio control ────────────────────────────────────────────────────────────

type ColorTheme = "light" | "dark"

function AudioControl({
  theme,
  onSongComplete,
}: {
  theme: ColorTheme
  onSongComplete: () => void
}) {
  const [playing, setPlaying] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const uninterruptedStartRef = useRef(0)
  const audioFile =
    theme === "dark" ? siteConfig.audio.darkFile : siteConfig.audio.file
  const audioTitle =
    theme === "dark" ? siteConfig.audio.darkTitle : siteConfig.audio.title
  const previousAudioFileRef = useRef(audioFile)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = 0.55
    audio.load()

    const startAudio = async () => {
      try {
        await audio.play()
      } catch {
        // Browsers may require the first visitor interaction before playing audio.
      }
    }
    startAudio()

    const onInteract = async (event: Event) => {
      const target = event.target
      if (target instanceof Element && target.closest("[data-audio-control]"))
        return

      if (audio.paused) {
        try {
          await audio.play()
          document.removeEventListener("pointerdown", onInteract)
          document.removeEventListener("keydown", onInteract)
        } catch {
          // The visible button remains available if autoplay is blocked.
        }
      }
    }

    document.addEventListener("pointerdown", onInteract)
    document.addEventListener("keydown", onInteract)

    return () => {
      audio.pause()
      document.removeEventListener("pointerdown", onInteract)
      document.removeEventListener("keydown", onInteract)
    }
  }, [])

  useEffect(() => {
    if (previousAudioFileRef.current === audioFile) return

    const audio = audioRef.current
    if (!audio) return

    const shouldResume = playing
    previousAudioFileRef.current = audioFile
    setAudioError(false)
    audio.load()

    if (shouldResume) {
      audio.play().catch(() => setAudioError(true))
    }
  }, [audioFile, playing])

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (!audio.paused) {
      audio.pause()
      return
    }

    setAudioError(false)
    try {
      await audio.play()
    } catch {
      setAudioError(true)
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={audioFile}
        preload="auto"
        autoPlay
        onPlay={() => {
          uninterruptedStartRef.current = audioRef.current?.currentTime ?? 0
          setPlaying(true)
          setAudioError(false)
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          const audio = audioRef.current
          if (!audio) return
          if (uninterruptedStartRef.current <= 0.5) onSongComplete()
          audio.currentTime = 0
          uninterruptedStartRef.current = 0
          audio.play().catch(() => setAudioError(true))
        }}
        onError={() => setAudioError(true)}
      />

      <button
        type="button"
        data-audio-control
        onClick={toggle}
        aria-label={playing ? "Pausar música" : "Tocar música"}
        className="audio-control floating-corner-control fixed bottom-6 left-6 z-50 flex flex-col items-center justify-center photo-hover"
        style={{
          background: "#F3EBDD",
          border: "2px dashed #C4B49A",
          boxShadow: "2px 3px 12px rgba(0,0,0,0.15)",
          cursor: "pointer",
        }}
      >
        <span style={{ fontSize: 18 }}>{playing ? "♫" : "♩"}</span>
        <span
          className="font-script"
          style={{
            fontSize: 9,
            color: audioError ? "#A76464" : "#716052",
            marginTop: 2,
            whiteSpace: "nowrap",
          }}
        >
          {audioError ? "tentar novamente" : playing ? "pausar" : "ouvir"}
        </span>
        <span
          className="font-sans"
          style={{
            fontSize: 8,
            color: "#9B9086",
            marginTop: 1,
            whiteSpace: "nowrap",
          }}
        >
          {audioTitle}
        </span>
      </button>
    </>
  )
}

// ─── Back to top ──────────────────────────────────────────────────────────────

function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <a
      href="#inicio"
      aria-label="Voltar ao início"
      className="back-to-top-control floating-corner-control fixed bottom-6 right-6 z-50 photo-hover flex flex-col items-center justify-center"
      style={{
        background: "#F3EBDD",
        border: "2px solid #C4B49A",
        boxShadow: "2px 4px 12px rgba(0,0,0,0.15)",
        textDecoration: "none",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: "opacity 0.4s ease, transform 0.4s ease",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <span className="font-sans" style={{ fontSize: 16, color: "#716052" }}>
        ↑
      </span>
      <span
        className="font-script"
        style={{ fontSize: 9, color: "#9B9086", marginTop: 1 }}
      >
        início
      </span>
    </a>
  )
}

// ─── Theme control ────────────────────────────────────────────────────────────

function ThemeControl({
  theme,
  onThemeChange,
}: {
  theme: ColorTheme
  onThemeChange: (theme: ColorTheme) => void
}) {
  const dark = theme === "dark"

  return (
    <button
      type="button"
      aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"}
      role="switch"
      aria-checked={dark}
      onClick={() => onThemeChange(dark ? "light" : "dark")}
      className="theme-control fixed z-50"
    >
      <span className="theme-switch-track" aria-hidden="true">
        <span className="theme-switch-symbol theme-switch-sun">☀</span>
        <span className="theme-switch-symbol theme-switch-moon">☾</span>
        <span className="theme-switch-thumb" />
      </span>
      <span className="sr-only">
        {dark ? "Modo escuro ativo" : "Modo claro ativo"}
      </span>
    </button>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [easterEggQueue, setEasterEggQueue] = useState<EasterEggId[]>([])
  const [rewardCodes, setRewardCodes] = useState<
    Partial<Record<TrackedRewardId, RewardCodeState>>
  >(() => {
    const storedEntries = trackedRewardIds.flatMap((rewardId) => {
      const stored = rewardTrackingService.getStored(rewardId)
      return stored
        ? ([[rewardId, { status: "ready", ...stored }]] as const)
        : []
    })
    return Object.fromEntries(storedEntries)
  })
  const [generousFriendUnlocked, setGenerousFriendUnlocked] = useState(false)
  const [generousFriendDismissed, setGenerousFriendDismissed] = useState(
    () =>
      typeof window !== "undefined" &&
      window.localStorage.getItem(GENEROUS_FRIEND_STORAGE_KEY) === "true",
  )
  const pendingEasterEggsRef = useRef<Set<EasterEggId>>(new Set())
  const pendingRewardRequestsRef = useRef<Set<TrackedRewardId>>(new Set())
  const [foundEasterEggs] = useState<Set<EasterEggId>>(() => {
    const storedIds = readStoredStringSet(EASTER_EGG_STORAGE_KEY)
    return new Set(
      [...storedIds].filter((id): id is EasterEggId => easterEggIds.has(id)),
    )
  })
  const [clickedAdventurePhotos] = useState(() =>
    readStoredStringSet(ADVENTURE_PHOTOS_STORAGE_KEY),
  )
  const [poppedBalloons] = useState(() =>
    readStoredStringSet(BALLOONS_STORAGE_KEY),
  )
  const [theme, setTheme] = useState<ColorTheme>(() => {
    if (typeof window === "undefined") return "light"
    const savedTheme = window.localStorage.getItem("wedding-color-theme")
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme
    return "light"
  })

  const trackReward = useCallback((rewardId: TrackedRewardId) => {
    if (pendingRewardRequestsRef.current.has(rewardId)) return

    const stored = rewardTrackingService.getStored(rewardId)
    setRewardCodes((current) => ({
      ...current,
      [rewardId]: stored
        ? { status: "ready", ...stored }
        : { status: "loading" },
    }))
    pendingRewardRequestsRef.current.add(rewardId)

    void rewardTrackingService
      .register(rewardId)
      .then((registration) => {
        setRewardCodes((current) => ({
          ...current,
          [rewardId]: { status: "ready", ...registration },
        }))
      })
      .catch(() => {
        setRewardCodes((current) => {
          if (current[rewardId]?.status === "ready") return current
          return { ...current, [rewardId]: { status: "error" } }
        })
      })
      .finally(() => {
        pendingRewardRequestsRef.current.delete(rewardId)
      })
  }, [])

  const unlockEasterEgg = useCallback(
    (easterEggId: EasterEggId) => {
      if (
        foundEasterEggs.has(easterEggId) ||
        pendingEasterEggsRef.current.has(easterEggId)
      ) {
        return
      }
      trackReward(easterEggId)
      pendingEasterEggsRef.current.add(easterEggId)
      setEasterEggQueue((current) =>
        current.includes(easterEggId)
          ? current
          : [...current, easterEggId],
      )
    },
    [foundEasterEggs, trackReward],
  )

  const handleThemeChange = useCallback(
    (nextTheme: ColorTheme) => {
      setTheme(nextTheme)
      const storedCount = Number(
        window.localStorage.getItem(THEME_TOGGLE_STORAGE_KEY),
      )
      const nextCount = (Number.isFinite(storedCount) ? storedCount : 0) + 1
      window.localStorage.setItem(
        THEME_TOGGLE_STORAGE_KEY,
        String(nextCount),
      )
      if (nextCount >= 6) unlockEasterEgg("theme-tester")
    },
    [unlockEasterEgg],
  )

  const handleAdventurePhotoClick = useCallback(
    (photoId: string) => {
      clickedAdventurePhotos.add(photoId)
      window.localStorage.setItem(
        ADVENTURE_PHOTOS_STORAGE_KEY,
        JSON.stringify([...clickedAdventurePhotos]),
      )
      if (clickedAdventurePhotos.size >= 4) unlockEasterEgg("adventures")
    },
    [clickedAdventurePhotos, unlockEasterEgg],
  )

  const handleBalloonPop = useCallback(
    (balloonId: string) => {
      poppedBalloons.add(balloonId)
      window.localStorage.setItem(
        BALLOONS_STORAGE_KEY,
        JSON.stringify([...poppedBalloons]),
      )
      if (poppedBalloons.size >= 3) unlockEasterEgg("balloons")
    },
    [poppedBalloons, unlockEasterEgg],
  )

  const unlockGenerousFriend = useCallback(() => {
    if (!generousFriendDismissed) {
      trackReward("generous-friend")
      setGenerousFriendUnlocked(true)
    }
  }, [generousFriendDismissed, trackReward])

  const dismissGenerousFriend = useCallback(() => {
    setGenerousFriendUnlocked(false)
    setGenerousFriendDismissed(true)
    window.localStorage.setItem(GENEROUS_FRIEND_STORAGE_KEY, "true")
  }, [])

  const dismissCurrentEasterEgg = useCallback(() => {
    const dismissedEasterEgg = easterEggQueue[0]
    if (dismissedEasterEgg) {
      pendingEasterEggsRef.current.delete(dismissedEasterEgg)
      foundEasterEggs.add(dismissedEasterEgg)
      window.localStorage.setItem(
        EASTER_EGG_STORAGE_KEY,
        JSON.stringify([...foundEasterEggs]),
      )
    }
    setEasterEggQueue((current) => current.slice(1))
  }, [easterEggQueue, foundEasterEggs])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem("wedding-color-theme", theme)
  }, [theme])

  useEffect(() => {
    foundEasterEggs.forEach((easterEggId) => trackReward(easterEggId))
    if (generousFriendDismissed) trackReward("generous-friend")
  }, [foundEasterEggs, generousFriendDismissed, trackReward])

  useEffect(() => {
    const openedAt = Date.now()
    const firstTenMinutesStart = Date.parse("2026-09-01T15:00:00Z")
    const firstTenMinutesEnd = Date.parse("2026-09-01T15:11:00Z")

    if (
      openedAt >= firstTenMinutesStart &&
      openedAt < firstTenMinutesEnd
    ) {
      unlockEasterEgg("fast-deploy")
    }

    const brazilHour = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Fortaleza",
        hour: "2-digit",
        hourCycle: "h23",
      })
        .formatToParts(new Date(openedAt))
        .find((part) => part.type === "hour")?.value,
    )
    if (brazilHour >= 0 && brazilHour < 6) unlockEasterEgg("twilight")

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      unlockEasterEgg("desktop")
    }

    const storedThemeToggleCount = Number(
      window.localStorage.getItem(THEME_TOGGLE_STORAGE_KEY),
    )
    if (storedThemeToggleCount >= 6) unlockEasterEgg("theme-tester")
    if (clickedAdventurePhotos.size >= 4) unlockEasterEgg("adventures")
    if (poppedBalloons.size >= 3) unlockEasterEgg("balloons")
  }, [clickedAdventurePhotos, poppedBalloons, unlockEasterEgg])

  useEffect(() => {
    let activeSeconds = Math.max(
      0,
      Number(window.localStorage.getItem(ACTIVE_TIME_STORAGE_KEY)) || 0,
    )
    if (activeSeconds >= 300) {
      unlockEasterEgg("contemplative")
      return
    }

    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== "visible" || !document.hasFocus()) return
      activeSeconds += 1
      window.localStorage.setItem(
        ACTIVE_TIME_STORAGE_KEY,
        String(activeSeconds),
      )
      if (activeSeconds >= 300) {
        window.clearInterval(intervalId)
        unlockEasterEgg("contemplative")
      }
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [unlockEasterEgg])

  const activeEasterEgg = easterEggs.find(
    (easterEgg) => easterEgg.id === easterEggQueue[0],
  )

  return (
    <div
      className="app-shell relative"
      style={{ background: "#FAF7F0", minHeight: "100vh" }}
    >
      {/* Max-width content channel */}
      <div
        className="app-channel mx-auto"
        style={{ maxWidth: 980, position: "relative" }}
      >
        <HeroSection onBalloonPop={handleBalloonPop} />
        <WeddingSection />
        <StorySection />
        <AdventuresSection onPhotoClick={handleAdventurePhotoClick} />
        <GiftsSection
          onGenerousGift={unlockGenerousFriend}
          onBalloonPop={handleBalloonPop}
        />
        <PlansSection />
        <ClosingSection />

        {/* Footer */}
        <footer
          className="text-center py-10"
          style={{ borderTop: "1px dashed #D4C9A8" }}
        >
          <p className="font-script" style={{ fontSize: 16, color: "#9B9086" }}>
            ♡ Com amor, Deborah e João!
          </p>
          <p
            className="font-sans mt-1"
            style={{ fontSize: 11, color: "#C4B49A" }}
          >
            Desenvolvido com todo o carinho pela noiva ♡
          </p>
        </footer>
      </div>

      <AudioControl
        theme={theme}
        onSongComplete={() => unlockEasterEgg("listener")}
      />
      <ThemeControl theme={theme} onThemeChange={handleThemeChange} />
      <BackToTop />
      {activeEasterEgg && (
        <RewardModal
          key={activeEasterEgg.id}
          reward={activeEasterEgg}
          isEasterEgg
          codeState={rewardCodes[activeEasterEgg.id]}
          onRetryCode={() => trackReward(activeEasterEgg.id)}
          onClose={dismissCurrentEasterEgg}
        />
      )}
      {!activeEasterEgg && generousFriendUnlocked && (
        <RewardModal
          reward={generousFriendAchievement}
          isEasterEgg={false}
          codeState={rewardCodes[generousFriendAchievement.id]}
          onRetryCode={() => trackReward(generousFriendAchievement.id)}
          onClose={dismissGenerousFriend}
        />
      )}
    </div>
  )
}
