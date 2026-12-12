export interface NotificationPayload {
  recipient: string;
  template: string;
  variables: Record<string, string>;
}

export interface NotificationResult {
  channel: "whatsapp" | "sms" | "email" | "in_app";
  sent: boolean;
  providerMessageId: string | null;
  reason?: string;
}

export async function sendWhatsAppNotification(
  payload: NotificationPayload
): Promise<NotificationResult> {
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (process.env.WHATSAPP_PROVIDER !== "whatsapp" || !token || !phoneId) {
    return {
      channel: "whatsapp",
      sent: false,
      providerMessageId: null,
      reason: "WhatsApp Business API credentials not configured.",
    };
  }
  // Integration-ready hook: only return sent: true upon actual provider 2xx response.
  return {
    channel: "whatsapp",
    sent: false,
    providerMessageId: null,
    reason: `WhatsApp template '${payload.template}' queued (provider call not executed in offline mode).`,
  };
}

export async function sendSmsNotification(
  payload: NotificationPayload
): Promise<NotificationResult> {
  if (process.env.SMS_PROVIDER !== "sms" || !process.env.SMS_API_KEY) {
    return {
      channel: "sms",
      sent: false,
      providerMessageId: null,
      reason: `SMS provider not configured for ${payload.recipient}.`,
    };
  }
  return {
    channel: "sms",
    sent: false,
    providerMessageId: null,
    reason: "SMS provider call not executed in offline mode.",
  };
}
