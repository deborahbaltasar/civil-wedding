import { isSupabaseConfigured, supabase } from "../lib/supabase"

export interface Gift {
  id: string
  title: string
  description: string
  icon: string
  paperColor: string
  quotaValue: number
  quotaTotal: number
  quotaReserved: number
}

export type GiftReservationMode = "pix" | "reserve"

export type PixPaymentStatus = "pix_pending" | "paid" | "expired" | "failed" | "cancelled" | "refunded"

export interface PixCheckout {
  publicToken: string
  amount: number
  copyPaste: string
  qrCodeBase64: string
  expiresAt: string
}

export interface ManualReservationResult {
  publicToken: string
  gifts: Gift[]
}

export interface GiftReservation {
  id: string
  giftId: string
  guestName: string
  quantity: number
  mode: GiftReservationMode
  createdAt: string
}

interface DatabaseGift {
  id: string
  title: string
  description: string
  icon: string
  paper_color: string
  quota_value: number
  quota_total: number
  quota_reserved: number
  sort_order: number
}

export const defaultGifts: Gift[] = [
  {
    id: "painel-sala",
    title: "Painel da sala",
    description:
      "Ajude a Deborah na missão quase impossível de esconder todos os fios da sala.",
    icon: "🖼️",
    paperColor: "#F3E3AD",
    quotaValue: 150,
    quotaTotal: 5,
    quotaReserved: 0,
  },
  {
    id: "game-night",
    title: "Game Night",
    description:
      "Ajude a melhorar nosso repertório de jogos para as nossas famosas noites de Game Night. Ou jogue apenas Coup pelo resto da vida.",
    icon: "🎲",
    paperColor: "#B9CED8",
    quotaValue: 70,
    quotaTotal: 5,
    quotaReserved: 0,
  },
  {
    id: "sauna-deborah",
    title: "Sauna da Deborah",
    description:
      "Uma vaquinha para o aquecedor de água e para os dias de spa improvisado em casa.",
    icon: "♨️",
    paperColor: "#E4BBB6",
    quotaValue: 100,
    quotaTotal: 7,
    quotaReserved: 0,
  },
  {
    id: "condominio-torre-2",
    title: "Roubo do condomínio",
    description:
      "Condomínio já é caro, né? Agora imagine dividir a conta entre os moradores de uma torre só. Ajude os noivos a bancar esse roubo enquanto a torre 2 não fica pronta.",
    icon: "🏢",
    paperColor: "#C4CFB3",
    quotaValue: 250,
    quotaTotal: 3,
    quotaReserved: 0,
  },
  {
    id: "casamento-religioso",
    title: "Casamento religioso",
    description:
      "Teremos? Será? Seja uma das primeiras pessoas a acreditar nesse próximo capítulo.",
    icon: "⛪",
    paperColor: "#E2B18C",
    quotaValue: 350,
    quotaTotal: 10,
    quotaReserved: 0,
  },
  {
    id: "enxoval-hulk",
    title: "Enxoval do Hulk",
    description:
      "O Hulk percebeu que todo mundo está ganhando presente e também quer o dele.",
    icon: "🐶",
    paperColor: "#F3EBDD",
    quotaValue: 50,
    quotaTotal: 5,
    quotaReserved: 0,
  },
  {
    id: "vale-faxina",
    title: "Vale-faxina",
    description:
      "Ajude estes dois bagunceiros a contratar uma faxina e encontrar o chão da casa novamente de tempos em tempos.",
    icon: "🧹",
    paperColor: "#C8D8DD",
    quotaValue: 200,
    quotaTotal: 5,
    quotaReserved: 0,
  },
  {
    id: "kit-joao-resolve",
    title: "Kit “João resolve”",
    description:
      "Ferramentas para o João fingir que sabe consertar e montar tudo.",
    icon: "🧰",
    paperColor: "#E8D2CE",
    quotaValue: 80,
    quotaTotal: 6,
    quotaReserved: 0,
  },
  {
    id: "delivery-emergencia",
    title: "Delivery de emergência",
    description:
      "Para os dias em que nenhum dos dois estiver disposto a cozinhar.",
    icon: "🍕",
    paperColor: "#D8DCC7",
    quotaValue: 100,
    quotaTotal: 8,
    quotaReserved: 0,
  },
  {
    id: "tv-quarto",
    title: "Só Mais um Episódio",
    description:
      "Ajude a colocar uma TV no quarto do casal para aquelas maratonas que começam com “só um episódio” e terminam de madrugada.",
    icon: "📺",
    paperColor: "#F3E3AD",
    quotaValue: 300,
    quotaTotal: 7,
    quotaReserved: 0,
  },
  {
    id: "controle-portao-estacionamento",
    title: "Cota exclusiva",
    description:
      "Essa cota é especial e única: ajude a comprar o segundo controle do portão do estacionamento, porque o João se recusa a pagar R$ 80 em um controle.",
    icon: "🔑",
    paperColor: "#E8E1F0",
    quotaValue: 80,
    quotaTotal: 1,
    quotaReserved: 0,
  },
]

function mapDatabaseGift(gift: DatabaseGift): Gift {
  return {
    id: gift.id,
    title: gift.title,
    description: gift.description,
    icon: gift.icon,
    paperColor: gift.paper_color,
    quotaValue: gift.quota_value,
    quotaTotal: gift.quota_total,
    quotaReserved: gift.quota_reserved,
  }
}

function friendlyReservationError(message: string) {
  if (message.includes("QUOTAS_INSUFICIENTES"))
    return "Essa quantidade de cotas não está mais disponível. Atualize a quantidade e tente novamente."
  if (message.includes("PRESENTE_NAO_ENCONTRADO"))
    return "Não encontramos essa cota. Atualize a página e tente novamente."
  if (message.includes("NOME_INVALIDO"))
    return "Informe o nome de quem está presenteando."
  return "Não foi possível registrar a reserva agora. Tente novamente em alguns instantes."
}

async function edgeFunctionError(error: unknown, fallback: string) {
  const response = (error as { context?: Response } | null)?.context
  if (response instanceof Response) {
    try {
      const body = (await response.json()) as { error?: string }
      if (body.error) return body.error
    } catch {
      // The fallback below is safer than exposing an internal response.
    }
  }
  return fallback
}

// Remove only the obsolete prototype data. Shared reservations now live in Supabase.
if (typeof window !== "undefined") {
  localStorage.removeItem("adventure-book-gift-quotas-v2")
  localStorage.removeItem("adventure-book-gift-reservations-v1")
}

export const giftService = {
  isConfigured: isSupabaseConfigured,

  getAll: async (): Promise<Gift[]> => {
    if (!supabase) return defaultGifts
    const { data, error } = await supabase
      .from("gifts")
      .select(
        "id,title,description,icon,paper_color,quota_value,quota_total,quota_reserved,sort_order",
      )
      .order("sort_order", { ascending: true })

    if (error) throw new Error(friendlyReservationError(error.message))
    return ((data ?? []) as DatabaseGift[]).map(mapDatabaseGift)
  },

  reserve: async (
    id: string,
    quantity: number,
    guestName: string,
  ): Promise<ManualReservationResult> => {
    if (!supabase)
      throw new Error(
        "As reservas online ainda não foram conectadas ao Supabase.",
      )
    const { data, error } = await supabase.rpc("create_manual_gift_reservation", {
      p_gift_id: id,
      p_guest_name: guestName.trim(),
      p_quantity: quantity,
    })

    if (error) throw new Error(friendlyReservationError(error.message))
    const publicToken = (data?.[0] as { checkout_token?: string } | undefined)
      ?.checkout_token
    if (!publicToken)
      throw new Error("Não foi possível identificar a reserva criada.")
    return { publicToken, gifts: await giftService.getAll() }
  },

  cancelReservation: async (publicToken: string): Promise<Gift[]> => {
    if (!supabase)
      throw new Error(
        "As reservas online ainda não foram conectadas ao Supabase.",
      )
    const { data, error } = await supabase.rpc(
      "cancel_manual_gift_reservation",
      { p_public_token: publicToken },
    )
    if (error) throw new Error(friendlyReservationError(error.message))
    if (!data)
      throw new Error("Essa reserva já foi cancelada ou não está mais disponível.")
    return giftService.getAll()
  },

  createPix: async (
    id: string,
    quantity: number,
    guestName: string,
  ): Promise<PixCheckout> => {
    if (!supabase)
      throw new Error("O pagamento Pix ainda não foi conectado ao Supabase.")
    const { data, error } = await supabase.functions.invoke(
      "create-asaas-pix",
      {
        body: {
          giftId: id,
          quantity,
          guestName: guestName.trim(),
          website: "",
        },
      },
    )
    if (error)
      throw new Error(
        await edgeFunctionError(
          error,
          "Não foi possível gerar o Pix agora. Tente novamente.",
        ),
      )
    return data as PixCheckout
  },

  checkPixStatus: async (publicToken: string): Promise<PixPaymentStatus> => {
    if (!supabase)
      throw new Error("O pagamento Pix ainda não foi conectado ao Supabase.")
    const { data, error } = await supabase.functions.invoke(
      "check-pix-status",
      {
        body: { publicToken },
      },
    )
    if (error)
      throw new Error(
        await edgeFunctionError(
          error,
          "Não foi possível consultar o pagamento.",
        ),
      )
    return (data as { status: PixPaymentStatus }).status
  },

  subscribe: (onChange: (gifts: Gift[]) => void): () => void => {
    if (!supabase) return () => {}
    const client = supabase
    const channel = client
      .channel("shared-gift-quotas")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "gifts" },
        () => {
          void giftService
            .getAll()
            .then(onChange)
            .catch(() => {})
        },
      )
      .subscribe()

    return () => {
      void client.removeChannel(channel)
    }
  },
}
