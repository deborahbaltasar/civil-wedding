const DEFAULT_BASE_URL = "https://api-sandbox.asaas.com/v3"

export interface AsaasPayment {
  id: string
  externalReference?: string
  billingType?: string
  status?: string
  value?: number
  pixQrCodeId?: string
}

export interface AsaasList<T> {
  data: T[]
}

export interface AsaasPixKey {
  id: string
  key: string
  status: string
}

export interface AsaasStaticPixQrCode {
  id: string
  encodedImage: string
  payload: string
  expirationDate?: string
}

export async function asaasRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const apiKey = Deno.env.get("ASAAS_API_KEY")
  const baseUrl = (Deno.env.get("ASAAS_BASE_URL") ?? DEFAULT_BASE_URL).replace(
    /\/$/,
    "",
  )
  if (!apiKey) throw new Error("ASAAS_API_KEY is not configured")

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      accept: "application/json",
      access_token: apiKey,
      "User-Agent": "DeborahGiftRegistry/1.0",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  })

  const responseText = await response.text()
  let payload: unknown = null
  if (responseText) {
    try {
      payload = JSON.parse(responseText)
    } catch {
      payload = responseText
    }
  }

  if (!response.ok) {
    console.error("Asaas API error", response.status, payload)
    throw new Error(`Asaas request failed with status ${response.status}`)
  }

  return payload as T
}
