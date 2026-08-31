import { asaasRequest } from "../_shared/asaas.ts"
import type { AsaasList, AsaasPayment } from "../_shared/asaas.ts"
import { handleOptions, json } from "../_shared/http.ts"
import { createAdminClient } from "../_shared/supabase.ts"

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

Deno.serve(async (request) => {
  const optionsResponse = handleOptions(request)
  if (optionsResponse) return optionsResponse
  if (request.method !== "POST")
    return json({ error: "Método não permitido." }, 405)

  try {
    const body = (await request.json()) as { publicToken?: unknown }
    const publicToken =
      typeof body.publicToken === "string" ? body.publicToken : ""
    if (!UUID_PATTERN.test(publicToken))
      return json({ error: "Pagamento inválido." }, 400)

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("gift_reservations")
      .select("id,status,pix_expires_at,asaas_pix_qr_id,quantity,unit_value")
      .eq("public_token", publicToken)
      .maybeSingle()
    if (error) throw error
    if (!data) return json({ error: "Pagamento não encontrado." }, 404)

    // O webhook continua sendo a confirmação principal. Esta conciliação evita
    // deixar o convidado preso no QR Code se a entrega do webhook atrasar.
    if (data.status === "pix_pending" && data.asaas_pix_qr_id) {
      try {
        const pixQrCodeId = data.asaas_pix_qr_id as string
        const payments = await asaasRequest<AsaasList<AsaasPayment>>(
          `/payments?pixQrCodeId=${encodeURIComponent(pixQrCodeId)}&limit=10`,
        )
        const expectedAmount = Number(data.quantity) * Number(data.unit_value)
        const receivedPayment = payments.data?.find(
          (payment) =>
            payment.status === "RECEIVED" &&
            payment.billingType === "PIX" &&
            typeof payment.value === "number" &&
            payment.value === expectedAmount &&
            (!payment.pixQrCodeId || payment.pixQrCodeId === pixQrCodeId) &&
            (!payment.externalReference ||
              payment.externalReference === data.id),
        )

        if (receivedPayment?.id) {
          const { data: confirmed, error: confirmationError } =
            await supabase.rpc("confirm_static_pix_payment", {
              p_reservation_id: data.id,
              p_payment_id: receivedPayment.id,
              p_pix_qr_id: pixQrCodeId,
              p_amount: receivedPayment.value,
            })
          if (confirmationError) throw confirmationError
          if (confirmed) data.status = "paid"
        }
      } catch (reconciliationError) {
        console.error(
          "Failed to reconcile pending Pix with Asaas",
          reconciliationError,
        )
      }
    }

    const expired =
      data.status === "pix_pending" &&
      Boolean(data.pix_expires_at) &&
      Date.parse(data.pix_expires_at) <= Date.now()

    return json({ status: expired ? "expired" : data.status })
  } catch (error) {
    console.error("Failed to check Pix status", error)
    return json({ error: "Não foi possível consultar o pagamento." }, 500)
  }
})
