import { handleOptions, json } from "../_shared/http.ts"
import { createAdminClient } from "../_shared/supabase.ts"

type TelegramUpdate = {
  update_id: number
  message?: {
    text?: string
    chat?: { id?: number; type?: string }
    from?: { is_bot?: boolean }
  }
}

type NotificationPayload = Record<string, unknown>

const TELEGRAM_API = "https://api.telegram.org"
const INTERNAL_SECRET_HEADER = "x-telegram-notification-secret"

class PairingError extends Error {
  constructor(readonly reason: string) {
    super(reason)
  }
}

class TelegramApiError extends Error {
  constructor(
    readonly status: number,
    description: string,
  ) {
    super(description)
  }
}

function asText(value: unknown) {
  return typeof value === "string" ? value : ""
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0
}

function escapeHtml(value: unknown) {
  return asText(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function formatCurrency(value: unknown) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(asNumber(value))
}

function formatFortalezaTime(payload: NotificationPayload) {
  const timestamp =
    asText(payload.paidAt) ||
    asText(payload.unlockedAt) ||
    asText(payload.createdAt)
  if (!timestamp) return ""

  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ""

  const time = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Fortaleza",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date)

  return `🕒 ${time.replace(":", "h")}`
}

function pluralizeQuotas(quantity: number) {
  return quantity === 1 ? "1 cota" : `${quantity} cotas`
}

function safeSecretEquals(received: string, expected: string) {
  const receivedBytes = new TextEncoder().encode(received)
  const expectedBytes = new TextEncoder().encode(expected)
  if (receivedBytes.length !== expectedBytes.length) return false

  let difference = 0
  for (let index = 0; index < receivedBytes.length; index += 1) {
    difference |= receivedBytes[index] ^ expectedBytes[index]
  }
  return difference === 0
}

function getPairingCommand(text: string | undefined) {
  const [command = "", ...argumentsList] = text?.trim().split(/\s+/) ?? []
  const normalizedCommand = command.toLowerCase()
  const isSupportedCommand =
    normalizedCommand === "/start" ||
    normalizedCommand.startsWith("/start@") ||
    normalizedCommand === "/pair" ||
    normalizedCommand.startsWith("/pair@")

  return { isSupportedCommand, argument: argumentsList.join(" ") }
}

function isPairingCommand(text: string | undefined, pairingCode: string) {
  const command = getPairingCommand(text)
  return (
    command.isSupportedCommand &&
    safeSecretEquals(command.argument, pairingCode)
  )
}

async function isInternalRequestAuthorized(request: Request) {
  const receivedSecret = request.headers.get(INTERNAL_SECRET_HEADER)
  if (!receivedSecret) return false

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("telegram_notification_security")
    .select("webhook_secret")
    .eq("singleton", true)
    .maybeSingle()
  if (error || !data?.webhook_secret) return false

  return safeSecretEquals(receivedSecret, data.webhook_secret)
}

function formatNotification(kind: string, payload: NotificationPayload) {
  const eventTime = formatFortalezaTime(payload)

  if (kind === "gift_reserved" || kind === "gift_paid") {
    const quantity = asNumber(payload.quantity)
    const heading =
      kind === "gift_paid" ? "💚 <b>Pix confirmado!</b>" : "🎁 <b>Nova reserva!</b>"
    const action = kind === "gift_paid" ? "comprou" : "reservou"
    const payment = kind === "gift_paid" ? "Pix confirmado" : "Reserva"

    return [
      heading,
      "",
      `<b>${escapeHtml(payload.guestName)}</b> ${action} ${pluralizeQuotas(quantity)} de <b>${escapeHtml(payload.giftTitle)}</b>.`,
      `Valor: <b>${formatCurrency(payload.totalValue)}</b>`,
      `Forma: ${payment}`,
      eventTime,
    ].join("\n")
  }

  const visitorCode = escapeHtml(payload.visitorCode)
  const rewardTitle = escapeHtml(payload.rewardTitle)
  const rewardCode = escapeHtml(payload.rewardCode)
  const found = asNumber(payload.easterEggsFound)

  if (payload.isEasterEgg === false) {
    return [
      "💸 <b>A generosidade foi detectada!</b>",
      "",
      `O visitante <b>${visitorCode}</b> desbloqueou <b>${rewardTitle}</b>.`,
      `Código do mimo: <code>${rewardCode}</code>`,
      "Essa conquista especial não entra na contagem dos 8 easter eggs.",
      eventTime,
    ].join("\n")
  }

  if (payload.completedAll === true) {
    return [
      "🏆 <b>ATENÇÃO, TEMOS UM CAÇADOR SUPREMO!</b>",
      "",
      `O visitante <b>${visitorCode}</b> encontrou <b>${rewardTitle}</b> e completou os 8 easter eggs!`,
      `Código do mimo: <code>${rewardCode}</code>`,
      "Preparem o prêmio e os aplausos. 👏",
      eventTime,
    ].join("\n")
  }

  const heading = found === 1
    ? "🕵️ <b>Novo caçador na área!</b>"
    : "🥚 <b>Mais um easter egg encontrado!</b>"

  return [
    heading,
    "",
    `O visitante <b>${visitorCode}</b> encontrou <b>${rewardTitle}</b>.`,
    `Progresso: <b>${found}/8 encontrados</b>`,
    `Código do mimo: <code>${rewardCode}</code>`,
    eventTime,
  ].join("\n")
}

async function telegramRequest<T>(
  token: string,
  method: string,
  body?: Record<string, unknown>,
) {
  const response = await fetch(`${TELEGRAM_API}/bot${token}/${method}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const result = (await response.json()) as {
    ok?: boolean
    result?: T
    description?: string
  }

  if (!response.ok || !result.ok) {
    throw new TelegramApiError(
      response.status,
      result.description || "Telegram request failed",
    )
  }

  return result.result as T
}

async function getPairedChatId() {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("telegram_notification_settings")
    .select("chat_id")
    .eq("singleton", true)
    .maybeSingle()

  if (error) throw error
  return data?.chat_id ? Number(data.chat_id) : null
}

async function pairPrivateChat(token: string, requestedPairingCode?: string) {
  const currentChatId = await getPairedChatId().catch(() => {
    throw new PairingError("settings_read_failed")
  })
  if (currentChatId) return { paired: true, alreadyPaired: true }

  const pairingCode = Deno.env.get("TELEGRAM_PAIRING_CODE")
  if (!pairingCode) throw new PairingError("pairing_code_missing")
  const requestCanIdentifyChat = requestedPairingCode !== undefined
  if (
    requestCanIdentifyChat &&
    !safeSecretEquals(requestedPairingCode, pairingCode)
  ) {
    throw new PairingError("pairing_code_invalid")
  }

  const updates = await telegramRequest<TelegramUpdate[]>(
    token,
    "getUpdates?allowed_updates=%5B%22message%22%5D",
  ).catch((error: unknown) => {
    if (error instanceof TelegramApiError) {
      if (error.status === 401) {
        throw new PairingError("bot_token_rejected")
      }
      if (
        error.status === 409 ||
        error.message.toLowerCase().includes("webhook")
      ) {
        throw new PairingError("telegram_webhook_active")
      }
      if (error.status === 429) {
        throw new PairingError("telegram_rate_limited")
      }
      throw new PairingError(`telegram_http_${error.status}`)
    }
    throw new PairingError("telegram_connection_failed")
  })
  const privateStarts = updates
    .filter(
      (update) =>
        update.message?.chat?.type === "private" &&
        typeof update.message.chat.id === "number" &&
        update.message.from?.is_bot !== true &&
        (isPairingCommand(update.message.text, pairingCode) ||
          (requestCanIdentifyChat &&
            getPairingCommand(update.message.text).isSupportedCommand)),
    )
    .sort((first, second) => second.update_id - first.update_id)
  const chatId = privateStarts[0]?.message?.chat?.id

  if (!chatId) {
    const privateMessages = updates.filter(
      (update) => update.message?.chat?.type === "private",
    )
    const pairingCommands = privateMessages.filter((update) => {
      const command = update.message?.text?.trim().split(/\s+/)[0]?.toLowerCase()
      return (
        command === "/start" ||
        command?.startsWith("/start@") ||
        command === "/pair" ||
        command?.startsWith("/pair@")
      )
    })

    return {
      paired: false,
      needsStart: true,
      diagnostics: {
        receivedUpdates: updates.length,
        privateMessages: privateMessages.length,
        pairingCommands: pairingCommands.length,
      },
    }
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from("telegram_notification_settings").insert({
    singleton: true,
    chat_id: chatId,
  })
  if (error && error.code !== "23505") {
    throw new PairingError("settings_write_failed")
  }

  await telegramRequest(token, "sendMessage", {
    chat_id: chatId,
    text: [
      "💌 <b>Central secreta conectada!</b>",
      "",
      "A partir de agora, você receberá aqui as novas reservas, os Pix confirmados e as descobertas dos easter eggs. 🤫",
    ].join("\n"),
    parse_mode: "HTML",
  }).catch(() => {
    throw new PairingError("confirmation_send_failed")
  })

  return { paired: true, alreadyPaired: false }
}

async function processEvent(token: string, eventId: string) {
  const chatId = await getPairedChatId()
  if (!chatId) return { sent: false, reason: "not_paired" }

  const supabase = createAdminClient()
  const { data, error } = await supabase.rpc("claim_telegram_notification", {
    p_event_id: eventId,
  })
  if (error) throw error

  const event = data?.[0] as
    | { event_kind?: string; event_payload?: NotificationPayload }
    | undefined
  if (!event?.event_kind || !event.event_payload) {
    return { sent: false, reason: "already_processed" }
  }

  try {
    await telegramRequest(token, "sendMessage", {
      chat_id: chatId,
      text: formatNotification(event.event_kind, event.event_payload),
      parse_mode: "HTML",
      disable_web_page_preview: true,
    })

    const { error: updateError } = await supabase
      .from("telegram_notification_events")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        processing_started_at: null,
        last_error: null,
      })
      .eq("id", eventId)
    if (updateError) throw updateError
    return { sent: true }
  } catch (error) {
    await supabase
      .from("telegram_notification_events")
      .update({
        status: "failed",
        processing_started_at: null,
        last_error: String(error instanceof Error ? error.message : error).slice(
          0,
          500,
        ),
      })
      .eq("id", eventId)
    throw error
  }
}

async function drainPendingEvents(token: string) {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("telegram_notification_events")
    .select("id")
    .in("status", ["pending", "failed", "processing"])
    .lt("attempts", 5)
    .order("created_at", { ascending: true })
    .limit(10)
  if (error) throw error

  const results = []
  for (const event of data ?? []) {
    try {
      results.push(await processEvent(token, event.id))
    } catch {
      results.push({ sent: false, reason: "send_failed" })
    }
  }
  return results
}

Deno.serve(async (request) => {
  const optionsResponse = handleOptions(request)
  if (optionsResponse) return optionsResponse
  if (request.method !== "POST") return json({ error: "Método inválido." }, 405)

  const token = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim().replace(/^bot/i, "")
  if (!token) return json({ error: "Telegram não configurado." }, 503)

  const body = (await request.json().catch(() => ({}))) as {
    action?: string
    eventId?: string
    pairingCode?: string
  }

  try {
    if (body.action === "pair") {
      return json(await pairPrivateChat(token, body.pairingCode))
    }

    if (!(await isInternalRequestAuthorized(request))) {
      return json({ error: "Não autorizado." }, 401)
    }

    if (body.action === "drain") {
      const pairing = await pairPrivateChat(token)
      if (!pairing.paired) return json(pairing)
      const results = await drainPendingEvents(token)
      return json({ paired: true, processed: results.length })
    }
    if (!body.eventId) return json({ error: "Evento inválido." }, 400)

    return json(await processEvent(token, body.eventId))
  } catch (error) {
    if (body.action === "pair" && error instanceof PairingError) {
      return json(
        { error: "Não foi possível concluir o pareamento.", reason: error.reason },
        500,
      )
    }
    return json({ error: "Não foi possível processar a notificação." }, 500)
  }
})
