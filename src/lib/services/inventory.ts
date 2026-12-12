import { BatchQcStatus } from "@prisma/client";

export interface BatchCandidate {
  id: string;
  batchNumber: string;
  expiryDate: Date | null;
  qtyAvailable: number;
  qcStatus: BatchQcStatus;
}

export interface FefoAllocationPlan {
  batchId: string;
  batchNumber: string;
  quantity: number;
}

export type ExpiryAlertBucket = "EXPIRED" | "30_DAYS" | "60_DAYS" | "90_DAYS" | "180_DAYS" | "OK";

export function isBatchExpired(expiryDate: Date | null, now = new Date()): boolean {
  if (!expiryDate) return false;
  return expiryDate.getTime() <= now.getTime();
}

export function getRemainingShelfLifeDays(expiryDate: Date | null, now = new Date()): number | null {
  if (!expiryDate) return null;
  const diffMs = expiryDate.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function classifyExpiryAlert(expiryDate: Date | null, now = new Date()): ExpiryAlertBucket {
  const days = getRemainingShelfLifeDays(expiryDate, now);
  if (days === null) return "OK";
  if (days <= 0) return "EXPIRED";
  if (days <= 30) return "30_DAYS";
  if (days <= 60) return "60_DAYS";
  if (days <= 90) return "90_DAYS";
  if (days <= 180) return "180_DAYS";
  return "OK";
}

/**
 * Selects batches using FEFO (First Expiry, First Out).
 * Strictly excludes expired batches and any batch where qcStatus !== "PASSED".
 */
export function planFefoAllocation(
  batches: BatchCandidate[],
  requiredQty: number,
  now = new Date()
): { allocations: FefoAllocationPlan[]; shortQty: number } {
  const eligible = batches
    .filter((b) => b.qcStatus === "PASSED" && b.qtyAvailable > 0 && !isBatchExpired(b.expiryDate, now))
    .sort((a, b) => {
      if (!a.expiryDate && !b.expiryDate) return 0;
      if (!a.expiryDate) return 1;
      if (!b.expiryDate) return -1;
      return a.expiryDate.getTime() - b.expiryDate.getTime();
    });

  let remaining = requiredQty;
  const allocations: FefoAllocationPlan[] = [];

  for (const batch of eligible) {
    if (remaining <= 0) break;
    const take = Math.min(batch.qtyAvailable, remaining);
    if (take > 0) {
      allocations.push({
        batchId: batch.id,
        batchNumber: batch.batchNumber,
        quantity: take,
      });
      remaining -= take;
    }
  }

  return { allocations, shortQty: remaining };
}
