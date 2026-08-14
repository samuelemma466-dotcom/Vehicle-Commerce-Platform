import { prisma } from "@/lib/prisma";
import { PaymentStatus, TransactionStatus, LedgerEntryType, GlobalRole } from "@prisma/client";
import { postLedgerEntries } from "./ledger.service";
import { recordBusinessEvent, recordAuditLog } from "./audit.service";
import { AppError, ForbiddenError, NotFoundError, ValidationError, ConflictError } from "@/lib/errors";

export interface CompanyBankConfiguration {
  bankName: string;
  accountName: string;
  accountNumber: string;
  routingCode?: string;
  swiftBic?: string;
  currency: string;
  transferInstructions: string;
  referencePrefix: string;
  isActive: boolean;
}

/**
 * Server-side secure company bank transfer configuration.
 * Configured via environment variables with strict platform fallbacks.
 */
export function getCompanyBankConfiguration(): CompanyBankConfiguration {
  return {
    bankName: process.env.COMPANY_BANK_NAME || "AutoTrust Escrow Reserve Bank",
    accountName: process.env.COMPANY_ACCOUNT_NAME || "AutoTrust Global Fiduciary & Escrow Ltd",
    accountNumber: process.env.COMPANY_ACCOUNT_NUMBER || "0982347102",
    routingCode: process.env.COMPANY_BANK_ROUTING || "ATUST-099",
    swiftBic: process.env.COMPANY_BANK_SWIFT || "ATUSTUS33",
    currency: process.env.COMPANY_BANK_CURRENCY || "USD",
    transferInstructions:
      process.env.COMPANY_BANK_INSTRUCTIONS ||
      "Transfer the required vehicle escrow funds directly to the AutoTrust corporate account. Enter your UNIQUE PAYMENT REFERENCE in the transfer narration/description so finance staff can match your wire instantly. Upload your transfer receipt once completed.",
    referencePrefix: "AT-PAY",
    isActive: true,
  };
}

/**
 * Formats a deterministic, unique payment reference for a transaction.
 */
export function generatePaymentReference(transactionReference: string, transactionId: string): string {
  const sanitizedRef = transactionReference.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const shortId = transactionId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase();
  return `AT-PAY-${sanitizedRef}-${shortId}`;
}

/**
 * Retrieves official bank transfer details and payment status for an authenticated participant.
 */
export async function getBankTransferDetails(params: {
  transactionId: string;
  userId: string;
  userRole?: GlobalRole;
}) {
  const transaction = await prisma.transaction.findUnique({
    where: { id: params.transactionId },
    include: {
      payment: {
        include: {
          attempts: {
            orderBy: { createdAt: "desc" },
            take: 5,
          },
        },
      },
      listing: {
        include: { vehicle: true },
      },
      buyerUser: {
        select: { id: true, email: true, profile: true },
      },
      sellerUser: {
        select: { id: true, email: true, profile: true },
      },
    },
  });

  if (!transaction || !transaction.payment) {
    throw new NotFoundError("Transaction or associated escrow payment record not found");
  }

  // Verify access authorization (buyer, seller, or platform staff/admin)
  const isBuyer = transaction.buyerUserId === params.userId;
  const isSeller = transaction.sellerUserId === params.userId;
  const isPlatformStaff =
    params.userRole === GlobalRole.SUPER_ADMIN ||
    params.userRole === GlobalRole.PLATFORM_ADMIN ||
    params.userRole === GlobalRole.PLATFORM_STAFF;

  if (!isBuyer && !isSeller && !isPlatformStaff) {
    throw new ForbiddenError("You are not authorized to view payment details for this transaction");
  }

  const bankConfig = getCompanyBankConfiguration();
  const paymentReference = generatePaymentReference(transaction.reference, transaction.id);

  // Retrieve or create the primary active PaymentAttempt for this bank transfer
  let activeAttempt = transaction.payment.attempts?.[0];
  if (!activeAttempt) {
    activeAttempt = await prisma.paymentAttempt.create({
      data: {
        paymentId: transaction.payment.id,
        gatewayReference: paymentReference,
        provider: "DIRECT_BANK_TRANSFER",
        paymentMethod: "BANK_TRANSFER",
        amount: transaction.payment.remainingAmount,
        status: PaymentStatus.PENDING,
      },
    });
  }

  return {
    bankDetails: {
      bankName: bankConfig.bankName,
      accountName: bankConfig.accountName,
      accountNumber: bankConfig.accountNumber,
      routingCode: bankConfig.routingCode,
      swiftBic: bankConfig.swiftBic,
      currency: bankConfig.currency,
      transferInstructions: bankConfig.transferInstructions,
      isActive: bankConfig.isActive,
    },
    transaction: {
      id: transaction.id,
      reference: transaction.reference,
      status: transaction.transactionStatus,
      vehicleTitle: transaction.listing?.title || "Vehicle Purchase",
    },
    payment: {
      id: transaction.payment.id,
      requiredAmount: Number(transaction.payment.requiredAmount),
      paidAmount: Number(transaction.payment.paidAmount),
      remainingAmount: Number(transaction.payment.remainingAmount),
      currency: transaction.payment.currency,
      paymentStatus: transaction.payment.paymentStatus,
    },
    paymentReference,
    latestAttempt: activeAttempt,
    allAttempts: transaction.payment.attempts || [],
  };
}

/**
 * Buyer submits proof of bank transfer.
 * Remains in PENDING_ADMIN_REVIEW state until finance staff review.
 */
export async function submitBankTransferProof(params: {
  transactionId: string;
  userId: string;
  senderBankName: string;
  senderAccountName: string;
  senderAccountNumber?: string;
  transferReference: string;
  paidAmount: number;
  proofDocumentUrl?: string;
  proofNotes?: string;
  ipAddress?: string;
}) {
  const transaction = await prisma.transaction.findUnique({
    where: { id: params.transactionId },
    include: {
      payment: true,
      listing: true,
      buyerUser: true,
    },
  });

  if (!transaction || !transaction.payment) {
    throw new NotFoundError("Transaction or escrow payment record not found");
  }

  // Only buyer can submit payment proof
  if (transaction.buyerUserId !== params.userId) {
    throw new ForbiddenError("Only the verified buyer can submit payment confirmation for this transaction");
  }

  // Validate amount
  if (!params.paidAmount || params.paidAmount <= 0) {
    throw new ValidationError("Payment amount must be greater than zero");
  }

  // Prevent duplicate transfer references across other approved/pending payments
  const existingWithRef = await prisma.paymentAttempt.findFirst({
    where: {
      gatewayResponse: {
        path: ["transferReference"],
        equals: params.transferReference.trim(),
      },
      status: { in: [PaymentStatus.SUCCESS, PaymentStatus.PENDING] },
      paymentId: { not: transaction.payment.id },
    },
  });

  if (existingWithRef) {
    throw new ConflictError("This bank transfer reference has already been allocated to another transaction");
  }

  const paymentReference = generatePaymentReference(transaction.reference, transaction.id);
  const nowIso = new Date().toISOString();

  const proofPayload = {
    senderBankName: params.senderBankName.trim(),
    senderAccountName: params.senderAccountName.trim(),
    senderAccountNumber: params.senderAccountNumber?.trim() || null,
    transferReference: params.transferReference.trim(),
    paidAmount: params.paidAmount,
    proofDocumentUrl: params.proofDocumentUrl || null,
    proofNotes: params.proofNotes?.trim() || null,
    submittedAt: nowIso,
    submittedByUserId: params.userId,
    verificationState: "PENDING_ADMIN_REVIEW",
  };

  // Find or create payment attempt
  let attempt = await prisma.paymentAttempt.findUnique({
    where: { gatewayReference: paymentReference },
  });

  if (attempt) {
    attempt = await prisma.paymentAttempt.update({
      where: { id: attempt.id },
      data: {
        amount: params.paidAmount,
        status: PaymentStatus.PENDING,
        provider: "DIRECT_BANK_TRANSFER",
        paymentMethod: "BANK_TRANSFER",
        gatewayResponse: proofPayload,
      },
    });
  } else {
    attempt = await prisma.paymentAttempt.create({
      data: {
        paymentId: transaction.payment.id,
        gatewayReference: paymentReference,
        provider: "DIRECT_BANK_TRANSFER",
        paymentMethod: "BANK_TRANSFER",
        amount: params.paidAmount,
        status: PaymentStatus.PENDING,
        gatewayResponse: proofPayload,
      },
    });
  }

  // Update Payment status to PENDING
  await prisma.payment.update({
    where: { id: transaction.payment.id },
    data: {
      paymentStatus: PaymentStatus.PENDING,
    },
  });

  // Create notifications for Platform Admins
  try {
    const adminUsers = await prisma.user.findMany({
      where: {
        globalRole: { in: [GlobalRole.SUPER_ADMIN, GlobalRole.PLATFORM_ADMIN] },
        status: "ACTIVE",
      },
      select: { id: true },
    });

    for (const admin of adminUsers) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          title: "Bank Transfer Proof Submitted",
          message: `Buyer submitted payment proof of $${params.paidAmount.toLocaleString()} for transaction #${transaction.reference}. Review required.`,
          targetUrl: "/admin/payments",
        },
      });
    }
  } catch (err) {
    console.error("Failed to dispatch admin notification:", err);
  }

  // Audit Log & Business Event
  await recordBusinessEvent({
    eventName: "PaymentProofSubmitted",
    entityType: "PaymentAttempt",
    entityId: attempt.id,
    actorUserId: params.userId,
    payloadJson: {
      transactionId: transaction.id,
      paymentReference,
      transferReference: params.transferReference,
      amount: params.paidAmount,
      senderBankName: params.senderBankName,
    },
  });

  await recordAuditLog({
    actorUserId: params.userId,
    action: "BANK_TRANSFER_PROOF_SUBMITTED",
    resourceType: "PaymentAttempt",
    resourceId: attempt.id,
    ipAddress: params.ipAddress,
    newValueJson: proofPayload,
  });

  return {
    success: true,
    paymentAttempt: attempt,
    paymentReference,
    status: "PENDING_ADMIN_REVIEW",
    message: "Payment proof submitted successfully. AutoTrust finance staff will verify the bank wire.",
  };
}

/**
 * Admin / Finance Staff Reviews & Verifies Bank Transfer Payment.
 * Actions: APPROVE, REJECT, REQUEST_EVIDENCE.
 */
export async function adminReviewBankTransferPayment(params: {
  paymentAttemptId: string;
  actorUserId: string;
  decision: "APPROVE" | "REJECT" | "REQUEST_EVIDENCE";
  notes?: string;
  rejectionReason?: string;
  evidenceInstructions?: string;
  verifiedAmount?: number;
  ipAddress?: string;
}) {
  const attempt = await prisma.paymentAttempt.findUnique({
    where: { id: params.paymentAttemptId },
    include: {
      payment: {
        include: {
          transaction: {
            include: {
              listing: true,
              offer: true,
              buyerUser: { select: { id: true, email: true, profile: true } },
              sellerUser: { select: { id: true, email: true, profile: true } },
            },
          },
        },
      },
    },
  });

  if (!attempt || !attempt.payment) {
    throw new NotFoundError("Payment attempt or escrow record not found");
  }

  const payment = attempt.payment;
  const transaction = payment.transaction;
  const nowIso = new Date().toISOString();
  const existingResponse = (attempt.gatewayResponse as Record<string, any>) || {};

  // 1. REJECT DECISION
  if (params.decision === "REJECT") {
    const updatedAttempt = await prisma.paymentAttempt.update({
      where: { id: attempt.id },
      data: {
        status: PaymentStatus.FAILED,
        gatewayResponse: {
          ...existingResponse,
          verificationState: "REJECTED",
          adminReview: {
            decision: "REJECT",
            reviewedByUserId: params.actorUserId,
            reviewedAt: nowIso,
            rejectionReason: params.rejectionReason || "Payment wire could not be verified on company bank clearing.",
            notes: params.notes || null,
          },
        },
      },
    });

    // Notify Buyer
    if (transaction.buyerUserId) {
      await prisma.notification.create({
        data: {
          userId: transaction.buyerUserId,
          title: "Bank Transfer Verification Failed",
          message: `Your payment proof for transaction #${transaction.reference} could not be verified. Reason: ${
            params.rejectionReason || "Bank wire unmatched."
          } Please review and resubmit proof.`,
          targetUrl: `/buyer/transactions/${transaction.id}`,
        },
      });
    }

    await recordBusinessEvent({
      eventName: "PaymentRejected",
      entityType: "PaymentAttempt",
      entityId: attempt.id,
      actorUserId: params.actorUserId,
      payloadJson: {
        transactionId: transaction.id,
        decision: "REJECT",
        rejectionReason: params.rejectionReason,
      },
    });

    await recordAuditLog({
      actorUserId: params.actorUserId,
      action: "PAYMENT_PROOF_REJECTED_BY_ADMIN",
      resourceType: "PaymentAttempt",
      resourceId: attempt.id,
      ipAddress: params.ipAddress,
      newValueJson: { decision: "REJECT", rejectionReason: params.rejectionReason, notes: params.notes },
    });

    return {
      success: true,
      decision: "REJECT",
      paymentAttempt: updatedAttempt,
      message: "Payment proof has been rejected.",
    };
  }

  // 2. REQUEST ADDITIONAL EVIDENCE
  if (params.decision === "REQUEST_EVIDENCE") {
    const updatedAttempt = await prisma.paymentAttempt.update({
      where: { id: attempt.id },
      data: {
        status: PaymentStatus.PENDING,
        gatewayResponse: {
          ...existingResponse,
          verificationState: "REQUIRES_EVIDENCE",
          adminReview: {
            decision: "REQUEST_EVIDENCE",
            reviewedByUserId: params.actorUserId,
            reviewedAt: nowIso,
            evidenceInstructions: params.evidenceInstructions || "Please upload an official bank PDF receipt or statement showing the reference number.",
            notes: params.notes || null,
          },
        },
      },
    });

    // Notify Buyer
    if (transaction.buyerUserId) {
      await prisma.notification.create({
        data: {
          userId: transaction.buyerUserId,
          title: "Additional Payment Evidence Requested",
          message: `AutoTrust Finance has requested additional documentation for transaction #${transaction.reference}: ${
            params.evidenceInstructions || "Please provide official bank confirmation."
          }`,
          targetUrl: `/buyer/transactions/${transaction.id}`,
        },
      });
    }

    await recordBusinessEvent({
      eventName: "PaymentEvidenceRequested",
      entityType: "PaymentAttempt",
      entityId: attempt.id,
      actorUserId: params.actorUserId,
      payloadJson: {
        transactionId: transaction.id,
        evidenceInstructions: params.evidenceInstructions,
      },
    });

    await recordAuditLog({
      actorUserId: params.actorUserId,
      action: "PAYMENT_EVIDENCE_REQUESTED_BY_ADMIN",
      resourceType: "PaymentAttempt",
      resourceId: attempt.id,
      ipAddress: params.ipAddress,
      newValueJson: { decision: "REQUEST_EVIDENCE", evidenceInstructions: params.evidenceInstructions },
    });

    return {
      success: true,
      decision: "REQUEST_EVIDENCE",
      paymentAttempt: updatedAttempt,
      message: "Additional evidence requested from buyer.",
    };
  }

  // 3. APPROVE PAYMENT (Idempotent & Fiduciary Settlement)
  if (attempt.status === PaymentStatus.SUCCESS) {
    return {
      success: true,
      decision: "APPROVE",
      status: "ALREADY_PROCESSED",
      paymentAttempt: attempt,
      message: "Payment attempt has already been verified and locked into escrow.",
    };
  }

  const amountToCredit = params.verifiedAmount && params.verifiedAmount > 0
    ? params.verifiedAmount
    : Number(attempt.amount);

  return await prisma.$transaction(async (tx) => {
    // 1. Update PaymentAttempt status
    const updatedAttempt = await tx.paymentAttempt.update({
      where: { id: attempt.id },
      data: {
        status: PaymentStatus.SUCCESS,
        amount: amountToCredit,
        gatewayResponse: {
          ...existingResponse,
          verificationState: "VERIFIED_AND_ESCROWED",
          adminReview: {
            decision: "APPROVE",
            reviewedByUserId: params.actorUserId,
            reviewedAt: nowIso,
            verifiedAmount: amountToCredit,
            notes: params.notes || "Bank wire confirmed in corporate escrow account.",
          },
        },
      },
    });

    // 2. Update Payment balances
    const currentPaid = Number(payment.paidAmount) || 0;
    const required = Number(payment.requiredAmount);
    const newPaidAmount = currentPaid + amountToCredit;
    const newRemainingAmount = Math.max(0, required - newPaidAmount);
    const isFullyPaid = newRemainingAmount === 0;

    const newPaymentStatus = isFullyPaid ? PaymentStatus.SUCCESS : PaymentStatus.PARTIAL;

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        paidAmount: newPaidAmount,
        remainingAmount: newRemainingAmount,
        paymentStatus: newPaymentStatus,
      },
    });

    // 3. Advance Transaction State
    if (isFullyPaid) {
      await tx.transaction.update({
        where: { id: transaction.id },
        data: {
          transactionStatus: TransactionStatus.PAYMENT_VERIFIED,
        },
      });

      // Update Listing status to RESERVED
      if (transaction.listingId) {
        await tx.vehicleListing.update({
          where: { id: transaction.listingId },
          data: { listingStatus: "RESERVED" },
        });
      }
    } else {
      await tx.transaction.update({
        where: { id: transaction.id },
        data: {
          transactionStatus: TransactionStatus.PAYMENT_PARTIALLY_RECEIVED,
        },
      });
    }

    // 4. Create Payment Allocations (3.5% Platform Commission)
    const commissionPct = 0.035;
    const commissionAmount = Math.round(amountToCredit * commissionPct * 100) / 100;
    const sellerNetAmount = amountToCredit - commissionAmount;

    await tx.paymentAllocation.createMany({
      data: [
        {
          paymentId: payment.id,
          allocationType: "SELLER_NET_VEHICLE_PRICE",
          amount: sellerNetAmount,
        },
        {
          paymentId: payment.id,
          allocationType: "PLATFORM_COMMISSION",
          amount: commissionAmount,
        },
      ],
    });

    // 5. Post Double-Entry Ledger Entries
    await postLedgerEntries([
      {
        debitAccountCode: "1010_CASH_ESCROW",
        creditAccountCode: "2010_SELLER_PAYABLE",
        amount: sellerNetAmount,
        entryType: LedgerEntryType.PAYMENT_RECEIVED,
        description: `Bank transfer payment approved for transaction ${transaction.reference} - Seller Payable`,
        transactionId: transaction.id,
        paymentAttemptId: updatedAttempt.id,
      },
      {
        debitAccountCode: "1010_CASH_ESCROW",
        creditAccountCode: "4010_PLATFORM_COMMISSION",
        amount: commissionAmount,
        entryType: LedgerEntryType.COMMISSION_RECOGNIZED,
        description: `Platform 3.5% commission on verified bank wire for transaction ${transaction.reference}`,
        transactionId: transaction.id,
        paymentAttemptId: updatedAttempt.id,
      },
    ]);

    // 6. Notify Buyer & Seller
    if (transaction.buyerUserId) {
      await tx.notification.create({
        data: {
          userId: transaction.buyerUserId,
          title: "Payment Verified — Escrow Secured",
          message: `Your bank transfer payment of $${amountToCredit.toLocaleString()} for transaction #${transaction.reference} has been verified and locked into AutoTrust Escrow.`,
          targetUrl: `/buyer/transactions/${transaction.id}`,
        },
      });
    }

    if (transaction.sellerUserId) {
      await tx.notification.create({
        data: {
          userId: transaction.sellerUserId,
          title: "Buyer Escrow Funded",
          message: `Buyer funds of $${amountToCredit.toLocaleString()} for vehicle #${transaction.reference} have been confirmed in AutoTrust Escrow. Title transfer & delivery dispatch authorized.`,
          targetUrl: `/seller/transactions/${transaction.id}`,
        },
      });
    }

    // 7. Audit Log & Business Events
    await recordBusinessEvent({
      eventName: "PaymentVerified",
      entityType: "Payment",
      entityId: payment.id,
      actorUserId: params.actorUserId,
      payloadJson: {
        transactionId: transaction.id,
        verifiedAmount: amountToCredit,
        isFullyPaid,
        gatewayReference: attempt.gatewayReference,
        method: "DIRECT_BANK_TRANSFER",
      },
    });

    await recordAuditLog({
      actorUserId: params.actorUserId,
      action: "PAYMENT_APPROVED_BY_ADMIN",
      resourceType: "Payment",
      resourceId: payment.id,
      ipAddress: params.ipAddress,
      newValueJson: {
        verifiedAmount: amountToCredit,
        paymentStatus: newPaymentStatus,
        transactionStatus: isFullyPaid ? "PAYMENT_VERIFIED" : "PAYMENT_PARTIALLY_RECEIVED",
        paymentAttemptId: updatedAttempt.id,
      },
    });

    return {
      success: true,
      decision: "APPROVE",
      paymentAttempt: updatedAttempt,
      isFullyPaid,
      message: "Bank transfer payment verified and successfully posted to escrow ledger.",
    };
  });
}
