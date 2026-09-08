import { isSupabaseConfigured, supabase } from "../lib/supabase"

export type EasterEggRankingEntry = {
  position: number
  visitorCode: string
  easterEggsFound: number
  reachedAt: string | null
  completedAll: boolean
}

type DatabaseRankingEntry = {
  rank_position?: number | string
  visitor_code?: string
  easter_eggs_found?: number | string
  reached_at?: string | null
  completed_all?: boolean
}

export async function getEasterEggRanking(): Promise<
  EasterEggRankingEntry[]
> {
  if (!supabase) {
    throw new Error("O ranking ainda não está disponível.")
  }

  const { data, error } = await supabase.rpc("get_easter_egg_ranking")

  if (error) {
    throw new Error("Não foi possível carregar o ranking agora.")
  }

  return ((data ?? []) as DatabaseRankingEntry[]).flatMap((entry) => {
    if (!entry.visitor_code) return []
    return [
      {
        position: Number(entry.rank_position) || 0,
        visitorCode: entry.visitor_code,
        easterEggsFound: Number(entry.easter_eggs_found) || 0,
        reachedAt: entry.reached_at ?? null,
        completedAll: Boolean(entry.completed_all),
      },
    ]
  })
}

export const easterEggRankingService = {
  isConfigured: isSupabaseConfigured,
  getAll: getEasterEggRanking,
}
