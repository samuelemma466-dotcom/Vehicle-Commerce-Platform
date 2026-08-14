'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { OfferTimeline, OfferItem } from '@/components/offers/OfferTimeline';
import { EmptyState } from '@/components/ui/empty-state';
import { Alert } from '@/components/ui/alert';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Tag } from 'lucide-react';

export default function BuyerOffersPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchOffers = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.offers.list();
      if (res.success && res.data?.offers) {
        setOffers(res.data.offers);
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load offers', err);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      fetchOffers();
    }
  }, [authLoading, fetchOffers]);

  const handleAcceptCounter = async (offerId: string) => {
    setActionLoading(true);
    setFeedback(null);
    try {
      const res = await api.offers.respond(offerId, { action: 'ACCEPT' });
      if (res.success) {
        setFeedback({
          type: 'success',
          message: 'Counter-offer accepted! The platform is provisioning your secure escrow transaction.',
        });
        await fetchOffers();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to accept counter-offer' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectCounter = async (offerId: string) => {
    setActionLoading(true);
    setFeedback(null);
    try {
      const res = await api.offers.respond(offerId, { action: 'REJECT' });
      if (res.success) {
        setFeedback({ type: 'success', message: 'Offer declined.' });
        await fetchOffers();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to decline offer' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Purchase Offers"
      subtitle="Manage your platform-mediated purchase offers, counter-proposals, and negotiation history"
    >
      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'} className="mb-6">
          {feedback.message}
        </Alert>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-slate-400 text-xs">Loading offers...</div>
      ) : offers.length > 0 ? (
        <OfferTimeline
          offers={offers}
          userRole="BUYER"
          onAccept={handleAcceptCounter}
          onReject={handleRejectCounter}
          isActionLoading={actionLoading}
        />
      ) : (
        <EmptyState
          icon={<Tag className="w-10 h-10 text-slate-300" />}
          title="No purchase offers found"
          description="When you make an offer on a vehicle in our catalog, its negotiation status will appear here."
          actionLabel="Explore Catalog"
          onAction={() => (window.location.href = '/marketplace')}
        />
      )}
    </DashboardLayout>
  );
}
