import { asaasRequest } from "../_shared/asaas.ts"
import type { AsaasList, AsaasPayment } from "../_shared/asaas.ts"
import { json } from "../_shared/http.ts"
import { createAdminClient } from "../_shared/supabase.ts"

Deno.serve(async (request) => {
  if (request.method !== "POST")
    return json({ error: "Método não permitido." }, 405)

  const expectedToken = Deno.env.get("PIX_CLEANUP_TOKEN") ?? ""
  const receivedToken =
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  if (!expectedToken || receivedToken !== expectedToken)
    return json({ error: "Não autorizado." }, 401)

  const supabase = createAdminClient()
  const { data: reservations, error } = await supabase
    .from("gift_reservations")
    .select("id,asaas_payment_id,asaas_pix_qr_id")
    .eq("status", "pix_pending")
    .lt("pix_expires_at", new Date().toISOString())
    .limit(50)
  if (error)
    return json({ error: "Falha ao consultar cobranças vencidas." }, 500)

  let expired = 0
  let received = 0
  let processing = 0

  for (const reservation of reservations ?? []) {
    try {
      if (reservation.asaas_pix_qr_id) {
        const payments = await asaasRequest<AsaasList<AsaasPayment>>(
          `/payments?pixQrCodeId=${encodeURIComponent(reservation.asaas_pix_qr_id)}&limit=1`,
        )
        const payment = payments.data?.[0]

        if (
          payment?.status === "RECEIVED" &&
          typeof payment.value === "number"
        ) {
          const { data: confirmed } = await supabase.rpc(
            "confirm_static_pix_payment",
            {
              p_reservation_id: reservation.id,
              p_payment_id: payment.id,
              p_pix_qr_id: reservation.asaas_pix_qr_id,
              p_amount: payment.value,
            },
          )
          if (confirmed) received += 1
        } else if (payment?.status === "CONFIRMED") {
          processing += 1
          continue
        } else {
          await supabase.rpc("release_pix_reservation", {
            p_reservation_id: reservation.id,
            p_status: "expired",
          })
          expired += 1
        }

        try {
          await asaasRequest(
            `/pix/qrCodes/static/${encodeURIComponent(reservation.asaas_pix_qr_id)}`,
            { method: "DELETE" },
          )
        } catch (deleteError) {
          console.error(
            "Failed to delete expired static Pix QR Code",
            deleteError,
          )
        }
        continue
      }

      if (!reservation.asaas_payment_id) {
        await supabase.rpc("release_pix_reservation", {
          p_reservation_id: reservation.id,
          p_status: "expired",
        })
        expired += 1
        continue
      }

      const payment = await asaasRequest<AsaasPayment>(
        `/payments/${encodeURIComponent(reservation.asaas_payment_id)}`,
      )
      if (payment.status === "RECEIVED" && typeof payment.value === "number") {
        const { data: confirmed } = await supabase.rpc("confirm_pix_payment", {
          p_reservation_id: reservation.id,
          p_payment_id: reservation.asaas_payment_id,
          p_amount: payment.value,
        })
        if (confirmed) received += 1
      } else if (payment.status === "CONFIRMED") {
        processing += 1
      } else {
        try {
          await asaasRequest(
            `/payments/${encodeURIComponent(reservation.asaas_payment_id)}`,
            { method: "DELETE" },
          )
        } catch (deleteError) {
          console.error("Failed to delete expired Asaas payment", deleteError)
        }
        await supabase.rpc("release_pix_reservation", {
          p_reservation_id: reservation.id,
          p_status: "expired",
        })
        expired += 1
      }
    } catch (reservationError) {
      console.error(
        "Failed to expire Pix reservation",
        reservation.id,
        reservationError,
      )
    }
  }

  return json({
    checked: reservations?.length ?? 0,
    expired,
    received,
    processing,
  })
})
