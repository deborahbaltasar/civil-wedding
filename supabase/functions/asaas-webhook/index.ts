import { asaasRequest } from "../_shared/asaas.ts"
import type { AsaasPayment } from "../_shared/asaas.ts"
import { json } from "../_shared/http.ts"
import { createAdminClient } from "../_shared/supabase.ts"

interface AsaasWebhookBody {
  id?: string
  event?: string
  payment?: { id?: string pixQrCodeId?: string }
}

function safeTokenEqual(received: string, expected: string) {
  if (received.length !== expected.length) return false
  let difference = 0
  for (let index = 0; index < received.length; index += 1) {
    difference |= received.charCodeAt(index) ^ expected.charCodeAt(index)
  }
  return difference === 0
}

Deno.serve(async (request) => {
  if (request.method !== "POST")
    return json({ error: "Método não permitido." }, 405)

  const expectedToken = Deno.env.get("ASAAS_WEBHOOK_TOKEN") ?? ""
  const receivedToken = request.headers.get("asaas-access-token") ?? ""
  if (!expectedToken || !safeTokenEqual(receivedToken, expectedToken))
    return json({ error: "Não autorizado." }, 401)

  const supabase = createAdminClient()
  let eventId = ""

  try {
    const body = (await request.json()) as AsaasWebhookBody
    eventId = body.id ?? ""
    const eventType = body.event ?? ""
    const paymentId = body.payment?.id ?? ""
    const pixQrCodeId = body.payment?.pixQrCodeId ?? ""
    if (!eventId || !eventType) return json({ error: "Evento inválido." }, 400)

    const { error: insertError } = await supabase
      .from("asaas_webhook_events")
      .insert({
        event_id: eventId,
        event_type: eventType,
        payment_id: paymentId || null,
      })
    if (insertError?.code === "23505")
      return json({ received: true, duplicate: true })
    if (insertError) throw insertError

    if (!paymentId) return json({ received: true })

    let reservationQuery = supabase
      .from("gift_reservations")
      .select("id,status,asaas_payment_id,asaas_pix_qr_id")
    reservationQuery = pixQrCodeId
      ? reservationQuery.eq("asaas_pix_qr_id", pixQrCodeId)
      : reservationQuery.eq("asaas_payment_id", paymentId)
    const { data: reservation, error: reservationError } =
      await reservationQuery.maybeSingle()
    if (reservationError) throw reservationError
    if (!reservation) return json({ received: true })

    if (eventType === "PAYMENT_RECEIVED") {
      const payment = await asaasRequest<AsaasPayment>(
        `/payments/${encodeURIComponent(paymentId)}`,
      )
      if (
        payment.status !== "RECEIVED" ||
        payment.billingType !== "PIX" ||
        typeof payment.value !== "number"
      ) {
        throw new Error("Asaas payment validation failed")
      }

      const staticPixQrId = payment.pixQrCodeId ?? pixQrCodeId
      const confirmation = staticPixQrId
        ? await supabase.rpc("confirm_static_pix_payment", {
            p_reservation_id: reservation.id,
            p_payment_id: paymentId,
            p_pix_qr_id: staticPixQrId,
            p_amount: payment.value,
          })
        : payment.externalReference === reservation.id
          ? await supabase.rpc("confirm_pix_payment", {
              p_reservation_id: reservation.id,
              p_payment_id: paymentId,
              p_amount: payment.value,
            })
          : {
              data: false,
              error: new Error("Payment external reference does not match"),
            }
      const { data: confirmed, error: confirmationError } = confirmation
      if (confirmationError || !confirmed)
        throw (
          confirmationError ?? new Error("Payment does not match reservation")
        )

      if (staticPixQrId) {
        try {
          await asaasRequest(
            `/pix/qrCodes/static/${encodeURIComponent(staticPixQrId)}`,
            { method: "DELETE" },
          )
        } catch (deleteError) {
          console.error("Failed to delete paid static Pix QR Code", deleteError)
        }
      }
    } else if (eventType === "PAYMENT_DELETED") {
      await supabase.rpc("release_pix_reservation", {
        p_reservation_id: reservation.id,
        p_status: "cancelled",
      })
    } else if (
      eventType === "PAYMENT_REFUNDED" &&
      reservation.status === "paid"
    ) {
      const { error: refundError } = await supabase
        .from("gift_reservations")
        .update({ status: "refunded" })
        .eq("id", reservation.id)
        .eq("status", "paid")
      if (refundError) throw refundError
    }

    return json({ received: true })
  } catch (error) {
    console.error("Failed to process Asaas webhook", error)
    if (eventId)
      await supabase
        .from("asaas_webhook_events")
        .delete()
        .eq("event_id", eventId)
    return json({ error: "Falha ao processar o evento." }, 500)
  }
})
