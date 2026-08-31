import { asaasRequest } from "../_shared/asaas.ts"
import type {
  AsaasList,
  AsaasPixKey,
  AsaasStaticPixQrCode,
} from "../_shared/asaas.ts"
import { handleOptions, json } from "../_shared/http.ts"
import { createAdminClient } from "../_shared/supabase.ts"

interface CreatePixBody {
  giftId?: unknown
  guestName?: unknown
  quantity?: unknown
  website?: unknown
}

Deno.serve(async (request) => {
  const optionsResponse = handleOptions(request)
  if (optionsResponse) return optionsResponse
  if (request.method !== "POST")
    return json({ error: "Método não permitido." }, 405)

  let reservationId: string | null = null
  let pixQrCodeId: string | null = null
  const supabase = createAdminClient()

  try {
    const body = (await request.json()) as CreatePixBody
    if (body.website)
      return json({ error: "Não foi possível gerar o Pix." }, 400)

    const giftId = typeof body.giftId === "string" ? body.giftId.trim() : ""
    const guestName =
      typeof body.guestName === "string" ? body.guestName.trim() : ""
    const quantity =
      typeof body.quantity === "number" ? body.quantity : Number.NaN

    if (
      !giftId ||
      guestName.length < 2 ||
      guestName.length > 120 ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      return json({ error: "Confira o nome e a quantidade informados." }, 400)
    }

    const { data, error } = await supabase.rpc("create_pix_reservation", {
      p_gift_id: giftId,
      p_guest_name: guestName,
      p_quantity: quantity,
    })
    if (error) throw error

    const reservation = data?.[0] as {
      reservation_id: string
      checkout_token: string
      amount: number
    } | undefined
    if (!reservation) throw new Error("Reservation was not created")
    reservationId = reservation.reservation_id

    const pixKeys = await asaasRequest<AsaasList<AsaasPixKey>>(
      "/pix/addressKeys?status=ACTIVE&limit=1",
    )
    const activePixKey = pixKeys.data?.[0]
    if (!activePixKey) throw new Error("NO_ACTIVE_PIX_KEY")

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString()
    const qrCode = await asaasRequest<AsaasStaticPixQrCode>(
      "/pix/qrCodes/static",
      {
        method: "POST",
        body: JSON.stringify({
          addressKey: activePixKey.key,
          description: "Presente para Deborah e João",
          value: reservation.amount,
          format: "ALL",
          expirationSeconds: 1800,
          allowsMultiplePayments: false,
          externalReference: reservationId,
        }),
      },
    )
    pixQrCodeId = qrCode.id

    const { error: updateError } = await supabase
      .from("gift_reservations")
      .update({
        asaas_pix_qr_id: qrCode.id,
        pix_copy_paste: qrCode.payload,
        pix_qr_base64: qrCode.encodedImage,
        pix_expires_at: expiresAt,
      })
      .eq("id", reservationId)
      .eq("status", "pix_pending")
    if (updateError) throw updateError

    return json({
      publicToken: reservation.checkout_token,
      amount: reservation.amount,
      copyPaste: qrCode.payload,
      qrCodeBase64: qrCode.encodedImage,
      expiresAt,
    })
  } catch (error) {
    console.error("Failed to create Asaas Pix", error)
    if (pixQrCodeId) {
      try {
        await asaasRequest(
          `/pix/qrCodes/static/${encodeURIComponent(pixQrCodeId)}`,
          { method: "DELETE" },
        )
      } catch (cleanupError) {
        console.error(
          "Failed to delete incomplete Asaas Pix QR Code",
          cleanupError,
        )
      }
    }
    if (reservationId) {
      await supabase.rpc("release_pix_reservation", {
        p_reservation_id: reservationId,
        p_status: "failed",
      })
    }
    const message = error instanceof Error ? error.message : ""
    if (message.includes("QUOTAS_INSUFICIENTES"))
      return json(
        { error: "Essa quantidade de cotas não está mais disponível." },
        409,
      )
    if (message.includes("NO_ACTIVE_PIX_KEY"))
      return json({ error: "A chave Pix do Asaas ainda não está ativa." }, 409)
    return json(
      {
        error:
          "Não foi possível gerar o Pix agora. Tente novamente em alguns instantes.",
      },
      500,
    )
  }
})
