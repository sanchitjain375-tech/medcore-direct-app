import { DeliveryProvider, DeliveryTier } from "@prisma/client";

export interface DeliveryBookingRequest {
  orderNumber: string;
  pickupPincode: string;
  dropPincode: string;
  tier: DeliveryTier;
}

export interface DeliveryBookingResult {
  provider: DeliveryProvider;
  booked: boolean;
  trackingId: string | null;
  message: string;
}

export interface DeliveryAdapter {
  bookDelivery(req: DeliveryBookingRequest): Promise<DeliveryBookingResult>;
}

class ManualDispatchAdapter implements DeliveryAdapter {
  async bookDelivery(req: DeliveryBookingRequest): Promise<DeliveryBookingResult> {
    return {
      provider: "MANUAL",
      booked: false,
      trackingId: null,
      message: `Queued for manual courier assignment from Admin Dashboard (${req.tier} to ${req.dropPincode}).`,
    };
  }
}

class PartnerApiStubAdapter implements DeliveryAdapter {
  constructor(private provider: "RAPIDO_PARCEL" | "UBER_PARCEL") {}

  async bookDelivery(): Promise<DeliveryBookingResult> {
    // Never fabricate API bookings when live credentials are not configured.
    return {
      provider: "MANUAL",
      booked: false,
      trackingId: null,
      message: `${this.provider} API credentials not configured; fallen back to manual admin dispatch.`,
    };
  }
}

export function getDeliveryAdapter(): DeliveryAdapter {
  const provider = process.env.DELIVERY_PROVIDER || "manual";
  if (provider === "rapido") return new PartnerApiStubAdapter("RAPIDO_PARCEL");
  if (provider === "uber") return new PartnerApiStubAdapter("UBER_PARCEL");
  return new ManualDispatchAdapter();
}
