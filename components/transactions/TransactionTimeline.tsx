'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ShieldCheck,
  CreditCard,
  Truck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';

export interface TransactionDetails {
  id: string;
  reference: string;
  transactionStatus: string;
  createdAt: string;
  completedAt?: string;
  listing?: {
    title: string;
    vehicle?: {
      make: string;
      model: string;
      year: number;
      vin: string;
    };
  };
  offer?: {
    currentPrice: number;
    currency: string;
  };
  payment?: {
    paymentStatus: string;
    requiredAmount: number;
    paidAmount: number;
    remainingAmount: number;
    currency: string;
  };
  deliveryOrder?: {
    deliveryStatus: string;
    trackingNumber?: string;
    carrierName?: string;
    originAddress?: string;
    destinationAddress?: string;
  };
  dispute?: {
    id: string;
    disputeStatus: string;
    reason: string;
    openedAt: string;
  };
}

export function TransactionTimeline({ transaction }: { transaction: TransactionDetails }) {
  const { transactionStatus, payment, deliveryOrder, dispute } = transaction;

  const getStatusBadge = (status: string, type: 'txn' | 'pay' | 'del' | 'disp') => {
    if (type === 'pay') {
      switch (status) {
        case 'HELD_IN_ESCROW':
          return <Badge variant="success"><ShieldCheck className="w-3 h-3 mr-1" />Held in Escrow</Badge>;
        case 'INITIATED':
        case 'PENDING':
          return <Badge variant="warning"><Clock className="w-3 h-3 mr-1" />Awaiting Payment</Badge>;
        case 'DISBURSED':
          return <Badge variant="success">Disbursed to Seller</Badge>;
        case 'REFUNDED':
          return <Badge variant="danger">Refunded to Buyer</Badge>;
        default:
          return <Badge variant="default">{status || 'Initiated'}</Badge>;
      }
    }

    if (type === 'del') {
      switch (status) {
        case 'DELIVERED':
        case 'ACCEPTED_BY_BUYER':
          return <Badge variant="success"><CheckCircle2 className="w-3 h-3 mr-1" />Delivered & Accepted</Badge>;
        case 'IN_TRANSIT':
          return <Badge variant="info"><Truck className="w-3 h-3 mr-1" />In Transit</Badge>;
        case 'PICKUP_SCHEDULED':
          return <Badge variant="warning">Pickup Scheduled</Badge>;
        default:
          return <Badge variant="neutral">{status || 'Pending Logistics'}</Badge>;
      }
    }

    if (type === 'disp') {
      if (!dispute) return <Badge variant="success">None (Clean)</Badge>;
      switch (dispute.disputeStatus) {
        case 'OPENED':
          return <Badge variant="danger"><AlertTriangle className="w-3 h-3 mr-1" />Dispute Opened</Badge>;
        case 'UNDER_ARBITRATION':
          return <Badge variant="warning">Under Arbitration</Badge>;
        case 'RESOLVED':
          return <Badge variant="info">Resolved by Platform</Badge>;
        default:
          return <Badge variant="danger">{dispute.disputeStatus}</Badge>;
      }
    }

    // Default Transaction status
    switch (status) {
      case 'COMPLETED':
        return <Badge variant="success"><CheckCircle2 className="w-3 h-3 mr-1" />Completed</Badge>;
      case 'IN_ESCROW':
        return <Badge variant="success"><ShieldCheck className="w-3 h-3 mr-1" />In Escrow</Badge>;
      case 'DOCUMENTATION':
        return <Badge variant="info">Doc Signing</Badge>;
      case 'IN_DELIVERY':
        return <Badge variant="info">In Delivery</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger">Cancelled</Badge>;
      default:
        return <Badge variant="warning">{status}</Badge>;
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
      {/* 4 Distinct Independent Pillars Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pillar 1: Transaction Lifecycle */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              1. Transaction Stage
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="mt-1">{getStatusBadge(transactionStatus, 'txn')}</div>
          <p className="mt-2 text-xs text-slate-500">
            Ref: <span className="font-mono font-semibold text-slate-800">{transaction.reference}</span>
          </p>
        </div>

        {/* Pillar 2: Payment & Escrow */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              2. Payment & Escrow
            </span>
            <CreditCard className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="mt-1">{getStatusBadge(payment?.paymentStatus || 'INITIATED', 'pay')}</div>
          <p className="mt-2 text-xs text-slate-500">
            Required: <span className="font-semibold text-slate-800">${payment?.requiredAmount?.toLocaleString()}</span>
          </p>
        </div>

        {/* Pillar 3: Logistics & Delivery */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              3. Delivery & Carrier
            </span>
            <Truck className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="mt-1">{getStatusBadge(deliveryOrder?.deliveryStatus || 'PENDING', 'del')}</div>
          <p className="mt-2 text-xs text-slate-500">
            Carrier: <span className="font-semibold text-slate-800">{deliveryOrder?.carrierName || 'Assigned by Platform'}</span>
          </p>
        </div>

        {/* Pillar 4: Dispute / Arbitration */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              4. Dispute Status
            </span>
            <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="mt-1">{getStatusBadge(dispute?.disputeStatus || 'NONE', 'disp')}</div>
          <p className="mt-2 text-xs text-slate-500">
            Arbitration: <span className="font-semibold text-slate-800">{dispute ? 'Active Review' : 'No Claims'}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
