import { isSupabaseConfigured, supabase } from "../lib/supabase"

export const trackedRewardIds = [
  "contemplative",
  "theme-tester",
  "twilight",
  "desktop",
  "fast-deploy",
  "adventures",
  "balloons",
  "listener",
  "generous-friend",
] as const

export type TrackedRewardId = (typeof trackedRewardIds)[number]

export type RewardRegistration = {
  visitorCode: string
  rewardCode: string
  easterEggsFound: number
  completedAll: boolean
}

const VISITOR_ID_STORAGE_KEY = "wedding-reward-visitor-id"
const VISITOR_SECRET_STORAGE_KEY = "wedding-reward-visitor-secret"
const REWARD_CODES_STORAGE_KEY = "wedding-reward-codes"

type VisitorCredentials = {
  id: string
  secret: string
}

type StoredRegistration = Pick<
  RewardRegistration,
  "visitorCode" | "rewardCode"
>

let inMemoryCredentials: VisitorCredentials | null = null

function randomHex(byteLength: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

function getOrCreateVisitorCredentials(): VisitorCredentials {
  if (inMemoryCredentials) return inMemoryCredentials

  try {
    const storedId = window.localStorage.getItem(VISITOR_ID_STORAGE_KEY)
    const storedSecret = window.localStorage.getItem(VISITOR_SECRET_STORAGE_KEY)
    if (
      storedId &&
      /^[0-9a-f-]{36}$/i.test(storedId) &&
      storedSecret &&
      /^[a-f0-9]{64}$/.test(storedSecret)
    ) {
      inMemoryCredentials = { id: storedId, secret: storedSecret }
      return inMemoryCredentials
    }

    const credentials = {
      id: crypto.randomUUID(),
      secret: randomHex(32),
    }
    window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, credentials.id)
    window.localStorage.setItem(VISITOR_SECRET_STORAGE_KEY, credentials.secret)
    inMemoryCredentials = credentials
    return credentials
  } catch {
    inMemoryCredentials = {
      id: crypto.randomUUID(),
      secret: randomHex(32),
    }
    return inMemoryCredentials
  }
}

function readStoredRegistrations() {
  if (typeof window === "undefined") return {}
  try {
    const stored = JSON.parse(
      window.localStorage.getItem(REWARD_CODES_STORAGE_KEY) ?? "{}",
    )
    return stored && typeof stored === "object"
      ? (stored as Partial<Record<TrackedRewardId, StoredRegistration>>)
      : {}
  } catch {
    return {}
  }
}

function storeRegistration(
  rewardId: TrackedRewardId,
  registration: RewardRegistration,
) {
  try {
    const registrations = readStoredRegistrations()
    registrations[rewardId] = {
      visitorCode: registration.visitorCode,
      rewardCode: registration.rewardCode,
    }
    window.localStorage.setItem(
      REWARD_CODES_STORAGE_KEY,
      JSON.stringify(registrations),
    )
  } catch {
    // The database remains the source of truth if local storage is unavailable.
  }
}

export function getStoredRewardRegistration(rewardId: TrackedRewardId) {
  return readStoredRegistrations()[rewardId] ?? null
}

export async function registerRewardUnlock(
  rewardId: TrackedRewardId,
): Promise<RewardRegistration> {
  if (!supabase) {
    throw new Error("O registro de recompensas ainda não está disponível.")
  }

  const visitor = getOrCreateVisitorCredentials()
  const { data, error } = await supabase.rpc("register_wedding_reward", {
    p_visitor_id: visitor.id,
    p_visitor_secret: visitor.secret,
    p_reward_id: rewardId,
  })

  if (error) {
    throw new Error("Não foi possível gerar o código do mimo agora.")
  }

  const row = data?.[0] as
    | {
        visitor_code?: string
        reward_code?: string
        easter_eggs_found?: number
        completed_all?: boolean
      }
    | undefined

  if (!row?.visitor_code || !row.reward_code) {
    throw new Error("Não foi possível identificar o código do mimo.")
  }

  const registration = {
    visitorCode: row.visitor_code,
    rewardCode: row.reward_code,
    easterEggsFound: Number(row.easter_eggs_found) || 0,
    completedAll: Boolean(row.completed_all),
  }
  storeRegistration(rewardId, registration)
  return registration
}

export const rewardTrackingService = {
  isConfigured: isSupabaseConfigured,
  getStored: getStoredRewardRegistration,
  register: registerRewardUnlock,
}
