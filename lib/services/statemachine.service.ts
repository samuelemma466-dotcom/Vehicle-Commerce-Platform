import {
  ListingStatus,
  OfferStatus,
  TransactionStatus,
  PaymentStatus,
  DeliveryStatus,
  DisputeStatus,
} from "@prisma/client";
import { AppError } from "@/lib/errors";

// Allowed transitions mapping
const LISTING_TRANSITIONS: Record<ListingStatus, ListingStatus[]> = {
  DRAFT: [ListingStatus.SUBMITTED, ListingStatus.ARCHIVED],
  SUBMITTED: [ListingStatus.UNDER_REVIEW, ListingStatus.INSPECTION_PENDING, ListingStatus.ARCHIVED, ListingStatus.DRAFT],
  UNDER_REVIEW: [ListingStatus.INSPECTION_PENDING, ListingStatus.APPROVED, ListingStatus.ARCHIVED],
  INSPECTION_PENDING: [ListingStatus.INSPECTION_IN_PROGRESS, ListingStatus.ARCHIVED],
  INSPECTION_IN_PROGRESS: [ListingStatus.APPROVED, ListingStatus.ARCHIVED],
  APPROVED: [ListingStatus.PUBLISHED, ListingStatus.ARCHIVED],
  PUBLISHED: [ListingStatus.RESERVED, ListingStatus.SOLD, ListingStatus.ARCHIVED],
  RESERVED: [ListingStatus.PUBLISHED, ListingStatus.SOLD, ListingStatus.ARCHIVED],
  SOLD: [ListingStatus.ARCHIVED],
  ARCHIVED: [],
};

const OFFER_TRANSITIONS: Record<OfferStatus, OfferStatus[]> = {
  PENDING: [OfferStatus.ACCEPTED, OfferStatus.COUNTERED, OfferStatus.REJECTED, OfferStatus.EXPIRED, OfferStatus.WITHDRAWN],
  COUNTERED: [OfferStatus.ACCEPTED, OfferStatus.REJECTED, OfferStatus.EXPIRED, OfferStatus.WITHDRAWN],
  ACCEPTED: [],
  REJECTED: [],
  EXPIRED: [],
  WITHDRAWN: [],
};

const TRANSACTION_TRANSITIONS: Record<TransactionStatus, TransactionStatus[]> = {
  CREATED: [TransactionStatus.PAYMENT_PENDING, TransactionStatus.CANCELLED],
  PAYMENT_PENDING: [TransactionStatus.PAYMENT_PARTIALLY_RECEIVED, TransactionStatus.PAYMENT_VERIFIED, TransactionStatus.CANCELLED],
  PAYMENT_PARTIALLY_RECEIVED: [TransactionStatus.PAYMENT_VERIFIED, TransactionStatus.CANCELLED],
  PAYMENT_VERIFIED: [TransactionStatus.DOCUMENTATION_PENDING, TransactionStatus.READY_FOR_DELIVERY, TransactionStatus.CANCELLED],
  DOCUMENTATION_PENDING: [TransactionStatus.READY_FOR_DELIVERY, TransactionStatus.CANCELLED],
  READY_FOR_DELIVERY: [TransactionStatus.IN_DELIVERY, TransactionStatus.CANCELLED],
  IN_DELIVERY: [TransactionStatus.DELIVERED, TransactionStatus.DISPUTED],
  DELIVERED: [TransactionStatus.COMPLETED, TransactionStatus.DISPUTED],
  DISPUTED: [TransactionStatus.COMPLETED, TransactionStatus.REFUNDED, TransactionStatus.CANCELLED],
  COMPLETED: [],
  CANCELLED: [],
  REFUNDED: [],
};

const PAYMENT_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  INITIATED: [PaymentStatus.PENDING, PaymentStatus.FAILED],
  PENDING: [PaymentStatus.PARTIAL, PaymentStatus.SUCCESS, PaymentStatus.FAILED],
  PARTIAL: [PaymentStatus.SUCCESS, PaymentStatus.FAILED],
  SUCCESS: [PaymentStatus.REFUNDED, PaymentStatus.CHARGEBACK],
  FAILED: [PaymentStatus.PENDING],
  REFUNDED: [],
  CHARGEBACK: [],
};

const DELIVERY_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  SCHEDULED: [DeliveryStatus.PICKUP_PENDING, DeliveryStatus.CANCELLED],
  PICKUP_PENDING: [DeliveryStatus.PICKED_UP, DeliveryStatus.CANCELLED],
  PICKED_UP: [DeliveryStatus.IN_TRANSIT, DeliveryStatus.FAILED],
  IN_TRANSIT: [DeliveryStatus.ARRIVED, DeliveryStatus.FAILED],
  ARRIVED: [DeliveryStatus.HANDED_OVER, DeliveryStatus.FAILED],
  HANDED_OVER: [DeliveryStatus.CONFIRMED, DeliveryStatus.FAILED],
  CONFIRMED: [],
  FAILED: [DeliveryStatus.SCHEDULED],
  CANCELLED: [],
};

const DISPUTE_TRANSITIONS: Record<DisputeStatus, DisputeStatus[]> = {
  OPEN: [DisputeStatus.UNDER_REVIEW, DisputeStatus.CLOSED],
  UNDER_REVIEW: [DisputeStatus.EVIDENCE_REQUIRED, DisputeStatus.ARBITRATION, DisputeStatus.CLOSED],
  EVIDENCE_REQUIRED: [DisputeStatus.ARBITRATION, DisputeStatus.UNDER_REVIEW],
  ARBITRATION: [DisputeStatus.RESOLVED_REFUND, DisputeStatus.RESOLVED_SETTLEMENT, DisputeStatus.CLOSED],
  RESOLVED_REFUND: [DisputeStatus.CLOSED],
  RESOLVED_SETTLEMENT: [DisputeStatus.CLOSED],
  CLOSED: [],
};

export function validateListingTransition(current: ListingStatus, next: ListingStatus) {
  if (current === next) return;
  const allowed = LISTING_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new AppError(`Invalid Listing status transition from ${current} to ${next}`, "INVALID_STATE_TRANSITION", 400);
  }
}

export function validateOfferTransition(current: OfferStatus, next: OfferStatus) {
  if (current === next) return;
  const allowed = OFFER_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new AppError(`Invalid Offer status transition from ${current} to ${next}`, "INVALID_STATE_TRANSITION", 400);
  }
}

export function validateTransactionTransition(current: TransactionStatus, next: TransactionStatus) {
  if (current === next) return;
  const allowed = TRANSACTION_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new AppError(`Invalid Transaction status transition from ${current} to ${next}`, "INVALID_STATE_TRANSITION", 400);
  }
}

export function validatePaymentTransition(current: PaymentStatus, next: PaymentStatus) {
  if (current === next) return;
  const allowed = PAYMENT_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new AppError(`Invalid Payment status transition from ${current} to ${next}`, "INVALID_STATE_TRANSITION", 400);
  }
}

export function validateDeliveryTransition(current: DeliveryStatus, next: DeliveryStatus) {
  if (current === next) return;
  const allowed = DELIVERY_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new AppError(`Invalid Delivery status transition from ${current} to ${next}`, "INVALID_STATE_TRANSITION", 400);
  }
}

export function validateDisputeTransition(current: DisputeStatus, next: DisputeStatus) {
  if (current === next) return;
  const allowed = DISPUTE_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new AppError(`Invalid Dispute status transition from ${current} to ${next}`, "INVALID_STATE_TRANSITION", 400);
  }
}
