export interface PaymentOrderRequest {
  orderNumber: string;
  amountInPaise: number;
  currency: "INR";
  customerEmail: string;
  customerMobile: string;
}

export interface PaymentOrderResult {
  provider: "test" | "razorpay";
  providerOrderId: string;
  status: "CREATED" | "PAID" | "FAILED";
  isTestMode: boolean;
  message: string;
}

export interface PaymentAdapter {
  createOrder(req: PaymentOrderRequest): Promise<PaymentOrderResult>;
}

class TestPaymentAdapter implements PaymentAdapter {
  async createOrder(req: PaymentOrderRequest): Promise<PaymentOrderResult> {
    return {
      provider: "test",
      providerOrderId: `TEST_PAY_${req.orderNumber}_${Date.now()}`,
      status: "PAID",
      isTestMode: true,
      message: "Completed via clearly marked Test Payment Environment (no real charge).",
    };
  }
}

class RazorpayAdapter implements PaymentAdapter {
  async createOrder(req: PaymentOrderRequest): Promise<PaymentOrderResult> {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new Error(
        "Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured."
      );
    }
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: req.amountInPaise,
        currency: req.currency,
        receipt: req.orderNumber,
      }),
    });
    if (!res.ok) {
      throw new Error(`Razorpay order creation failed with status ${res.status}`);
    }
    const data = (await res.json()) as { id: string };
    return {
      provider: "razorpay",
      providerOrderId: data.id,
      status: "CREATED",
      isTestMode: false,
      message: "Razorpay order created; awaiting customer payment confirmation.",
    };
  }
}

export function getPaymentAdapter(): PaymentAdapter {
  const provider = process.env.PAYMENT_PROVIDER || "test";
  if (provider === "razorpay") {
    return new RazorpayAdapter();
  }
  return new TestPaymentAdapter();
}
