'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { OfferTimeline, OfferItem } from '@/components/offers/OfferTimeline';
import { EmptyState } from '@/components/ui/empty-state';
import { Modal } from '@/components/ui/modal';
import { Input, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Tag } from 'lucide-react';

export default function SellerOffersPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Counter Modal
  const [counterModalOpen, setCounterModalOpen] = useState(false);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [counterNotes, setCounterNotes] = useState('');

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
        console.error('Failed to load seller offers', err);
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

  const handleAcceptOffer = async (offerId: string) => {
    setActionLoading(true);
    setFeedback(null);
    try {
      const res = await api.offers.respond(offerId, { action: 'ACCEPT' });
      if (res.success) {
        setFeedback({
          type: 'success',
          message: 'Offer accepted! The transaction has moved to Escrow Deposit stage.',
        });
        await fetchOffers();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to accept offer' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    setActionLoading(true);
    setFeedback(null);
    try {
      const res = await api.offers.respond(offerId, { action: 'REJECT' });
      if (res.success) {
        setFeedback({ type: 'success', message: 'Offer rejected.' });
        await fetchOffers();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to reject offer' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTriggerCounter = (offerId: string) => {
    setSelectedOfferId(offerId);
    setCounterModalOpen(true);
  };

  const handleSendCounter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOfferId || !counterPrice) return;

    setActionLoading(true);
    try {
      const res = await api.offers.respond(selectedOfferId, {
        action: 'COUNTER',
        counterPrice: Number(counterPrice),
        notes: counterNotes || undefined,
      });

      if (res.success) {
        setFeedback({ type: 'success', message: 'Counter-offer transmitted via platform mediation.' });
        setCounterModalOpen(false);
        setCounterPrice('');
        setCounterNotes('');
        await fetchOffers();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to submit counter-offer' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Incoming Buyer Offers"
      subtitle="Review platform-mediated buyer offers, accept terms, or counter with revised pricing"
    >
      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'} className="mb-6">
          {feedback.message}
        </Alert>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-slate-400 text-xs">Loading incoming offers...</div>
      ) : offers.length > 0 ? (
        <OfferTimeline
          offers={offers}
          userRole="SELLER"
          onAccept={handleAcceptOffer}
          onReject={handleRejectOffer}
          onCounter={handleTriggerCounter}
          isActionLoading={actionLoading}
        />
      ) : (
        <EmptyState
          icon={<Tag className="w-10 h-10 text-slate-300" />}
          title="No incoming offers"
          description="When buyers submit offers on your consigned listings, they will appear here for review."
        />
      )}

      {/* Modal: Counter Offer */}
      <Modal
        isOpen={counterModalOpen}
        onClose={() => setCounterModalOpen(false)}
        title="Propose Counter-Offer"
        description="The platform will mediate this counter-proposal back to the buyer."
      >
        <form onSubmit={handleSendCounter} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
              Counter Price ($ USD) *
            </label>
            <Input
              type="number"
              required
              placeholder="e.g. 42000"
              value={counterPrice}
              onChange={(e) => setCounterPrice(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
              Counter Justification / Note (Optional)
            </label>
            <Textarea
              placeholder="e.g. Price includes newly fitted commercial tires and fresh service."
              value={counterNotes}
              onChange={(e) => setCounterNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCounterModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={actionLoading}
              disabled={!counterPrice}
            >
              Transmit Counter Offer
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
