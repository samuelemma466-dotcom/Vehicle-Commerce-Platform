'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tag, ArrowRight, CheckCircle2, XCircle, Clock, Shield } from 'lucide-react';

export interface OfferItem {
  id: string;
  offeredAmount: number;
  currentPrice?: number;
  currency: string;
  offerStatus: string;
  notes?: string;
  createdAt: string;
  expiresAt?: string;
  listing?: {
    id: string;
    title: string;
    price: number;
    currency: string;
    vehicle?: {
      make: string;
      model: string;
      year: number;
    };
  };
  buyer?: {
    id: string;
    fullName: string;
  };
}

interface OfferTimelineProps {
  offers: OfferItem[];
  userRole: 'BUYER' | 'SELLER' | 'ADMIN';
  onAccept?: (offerId: string) => void;
  onReject?: (offerId: string) => void;
  onCounter?: (offerId: string) => void;
  isActionLoading?: boolean;
}

export function OfferTimeline({
  offers,
  userRole,
  onAccept,
  onReject,
  onCounter,
  isActionLoading = false,
}: OfferTimelineProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="warning"><Clock className="w-3 h-3 mr-1" />Pending Review</Badge>;
      case 'COUNTERED':
        return <Badge variant="info"><Tag className="w-3 h-3 mr-1" />Countered</Badge>;
      case 'ACCEPTED':
        return <Badge variant="success"><CheckCircle2 className="w-3 h-3 mr-1" />Accepted</Badge>;
      case 'REJECTED':
        return <Badge variant="danger"><XCircle className="w-3 h-3 mr-1" />Declined</Badge>;
      case 'EXPIRED':
        return <Badge variant="neutral">Expired</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  const formatPrice = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  return (
    <div className="space-y-4">
      {offers.map((offer, idx) => {
        const isPending = offer.offerStatus === 'PENDING';
        const isCountered = offer.offerStatus === 'COUNTERED';
        const displayAmount = offer.currentPrice || offer.offeredAmount;

        return (
          <div
            key={offer.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {offer.listing?.vehicle
                      ? `${offer.listing.vehicle.year} ${offer.listing.vehicle.make} ${offer.listing.vehicle.model}`
                      : offer.listing?.title || `Offer #${offer.id.slice(0, 8)}`}
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Submitted on {new Date(offer.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div>{getStatusBadge(offer.offerStatus)}</div>
            </div>

            {/* Pricing details */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50/70 p-3 rounded-lg border border-slate-100">
              <div>
                <span className="text-slate-500 block">List Price</span>
                <span className="font-semibold text-slate-700">
                  {offer.listing?.price ? formatPrice(offer.listing.price, offer.currency) : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Offered Amount</span>
                <span className="text-sm font-bold text-emerald-700">
                  {formatPrice(displayAmount, offer.currency)}
                </span>
              </div>
              {offer.expiresAt && (
                <div>
                  <span className="text-slate-500 block">Offer Validity</span>
                  <span className="font-medium text-slate-700">
                    Until {new Date(offer.expiresAt).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>

            {offer.notes && (
              <p className="mt-3 text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/60">
                <span className="font-semibold text-slate-800">Negotiation Note:</span> {offer.notes}
              </p>
            )}

            {/* Actions for Seller or Buyer based on state */}
            {(isPending || isCountered) && (
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                {userRole === 'SELLER' && isPending && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onCounter?.(offer.id)}
                      disabled={isActionLoading}
                    >
                      Counter Offer
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => onReject?.(offer.id)}
                      disabled={isActionLoading}
                    >
                      Decline
                    </Button>
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => onAccept?.(offer.id)}
                      disabled={isActionLoading}
                    >
                      Accept Offer
                    </Button>
                  </>
                )}

                {userRole === 'BUYER' && isCountered && (
                  <>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => onReject?.(offer.id)}
                      disabled={isActionLoading}
                    >
                      Decline Counter
                    </Button>
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => onAccept?.(offer.id)}
                      disabled={isActionLoading}
                    >
                      Accept Counter-Price
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
