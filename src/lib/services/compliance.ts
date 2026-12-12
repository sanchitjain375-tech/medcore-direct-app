import { ProductApprovalStatus, RegulatoryClass } from "@prisma/client";

export interface PublishGateInput {
  approvalStatus: ProductApprovalStatus;
  regulatoryClass: RegulatoryClass;
  licenceRequired: boolean;
  licenceNumber: string | null;
  licenceValidUntil: Date | null;
  now?: Date;
}

export interface PublishGateResult {
  canPublish: boolean;
  reasons: string[];
}

const CLASSES_REQUIRING_LICENCE: RegulatoryClass[] = [
  "MEDICAL_DEVICE",
  "IVD_DEVICE",
  "DRUG",
  "REAGENT_DRUG",
];

/**
 * Enforces regulatory approval before any product can be published to customers.
 */
export function evaluateProductPublishGate(input: PublishGateInput): PublishGateResult {
  const now = input.now ?? new Date();
  const reasons: string[] = [];

  if (input.approvalStatus !== "APPROVED") {
    reasons.push(`Product approval status is '${input.approvalStatus}', must be 'APPROVED'.`);
  }

  const needsLicence =
    input.licenceRequired || CLASSES_REQUIRING_LICENCE.includes(input.regulatoryClass);

  if (needsLicence) {
    if (!input.licenceNumber || input.licenceNumber.trim() === "") {
      reasons.push(
        `Regulatory class '${input.regulatoryClass}' requires a valid licence/registration number.`
      );
    }
    if (input.licenceValidUntil && input.licenceValidUntil.getTime() <= now.getTime()) {
      reasons.push("Product regulatory licence has expired.");
    }
  }

  return {
    canPublish: reasons.length === 0,
    reasons,
  };
}
