'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TransactionTimeline } from '@/components/transactions/TransactionTimeline';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Input, Textarea, Select } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api-client';
import {
  ShieldCheck,
  CreditCard,
  Truck,
  AlertTriangle,
  FileText,
  MessageSquare,
  Lock,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface Props {
  params: Promise<{ id: string }>;
}

export default function BuyerTransactionDetailsPage({ params }: Props) {
  const resolvedParams = use(params);
  const transactionId = resolvedParams.id;

  const [transaction, setTransaction] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Payment states
  const [isPaying, setIsPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);

  // Dispute Modal
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('TRANSIT_DAMAGE');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [disputeClaimAmount, setDisputeClaimAmount] = useState('');
  const [disputeLoading, setDisputeLoading] = useState(false);
  const [disputeSuccess, setDisputeSuccess] = useState<string | null>(null);
  const [disputeError, setDisputeError] = useState<string | null>(null);

  const fetchTransaction = React.useCallback(async () => {
    try {
      const res = await api.transactions.get(transactionId);
      if (res.success && res.data?.transaction) {
        setTransaction(res.data.transaction);
      } else {
        setError('Transaction not found');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load transaction');
    } finally {
      setIsLoading(false);
    }
  }, [transactionId]);

  useEffect(() => {
    fetchTransaction();
  }, [fetchTransaction]);

  const handlePayEscrow = async () => {
    setIsPaying(true);
    setPaymentSuccess(null);
    try {
      const res = await api.payments.initialize({
        transactionId,
        amount: transaction?.payment?.remainingAmount || transaction?.payment?.requiredAmount || 10000,
      });

      if (res.success && res.data?.authorizationUrl) {
        // Redirect to Paystack checkout or simulate authorization
        window.location.href = res.data.authorizationUrl;
      } else if (res.success) {
        setPaymentSuccess('Payment initiated into Escrow! AutoTrust custody is active.');
        await fetchTransaction();
      }
    } catch (err: any) {
      setError(err.message || 'Payment initialization failed');
    } finally {
      setIsPaying(false);
    }
  };

  const handleOpenDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    setDisputeLoading(true);
    setDisputeError(null);

    try {
      const res = await api.disputes.create({
        transactionId,
        reason: disputeReason,
        description: disputeDesc,
        claimAmount: disputeClaimAmount ? Number(disputeClaimAmount) : undefined,
      });

      if (res.success) {
        setDisputeSuccess('Dispute formally registered with Platform Arbitration. Escrow release frozen.');
        setTimeout(() => {
          setDisputeModalOpen(false);
          fetchTransaction();
        }, 1500);
      }
    } catch (err: any) {
      setDisputeError(err.message || 'Failed to submit dispute claim');
    } finally {
      setDisputeLoading(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Transaction Dossier">
        <Skeleton className="h-48 w-full rounded-2xl mb-6" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </DashboardLayout>
    );
  }

  if (error || !transaction) {
    return (
      <DashboardLayout title="Transaction Dossier">
        <Alert variant="error">{error || 'Transaction record unavailable'}</Alert>
      </DashboardLayout>
    );
  }

  const { vehicle } = transaction.listing || {};
  const isAwaitingPayment =
    transaction.payment?.paymentStatus === 'INITIATED' ||
    transaction.payment?.paymentStatus === 'PENDING' ||
    !transaction.payment;

  return (
    <DashboardLayout
      title={`Transaction #${transaction.reference}`}
      subtitle={vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Vehicle Purchase Dossier'}
      actions={
        <div className="flex items-center gap-2">
          <Link href={`/buyer/messages`}>
            <Button variant="outline" size="sm">
              <MessageSquare className="w-4 h-4 mr-1.5" />
              Platform Chat
            </Button>
          </Link>
          {!transaction.dispute && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDisputeModalOpen(true)}
            >
              <AlertTriangle className="w-4 h-4 mr-1.5" />
              Open Dispute
            </Button>
          )}
        </div>
      }
    >
      {paymentSuccess && <Alert variant="success" className="mb-6">{paymentSuccess}</Alert>}

      {/* 4-Pillar Milestone Tracker */}
      <TransactionTimeline transaction={transaction} />

      {/* Main Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Escrow Custody & Logistics */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Escrow Payment Action Box */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-emerald-600" />
                  <div>
                    <CardTitle>Escrow Custody Status</CardTitle>
                    <p className="text-xs text-slate-500">Funds are locked under AutoTrust regulatory trust</p>
                  </div>
                </div>
                <Badge variant={isAwaitingPayment ? 'warning' : 'success'}>
                  {transaction.payment?.paymentStatus || 'PAYMENT REQUIRED'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-400 block font-medium">Agreed Vehicle Price</span>
                  <span className="text-sm font-bold text-slate-900">
                    ${(transaction.offer?.currentPrice || transaction.listing?.price)?.toLocaleString()} USD
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Paid into Escrow</span>
                  <span className="text-sm font-bold text-emerald-700">
                    ${transaction.payment?.paidAmount?.toLocaleString() || '0'} USD
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Escrow Balance Status</span>
                  <span className="text-sm font-bold text-slate-800">
                    {isAwaitingPayment ? 'Awaiting Deposit' : 'Secured in Custody'}
                  </span>
                </div>
              </div>

              {isAwaitingPayment && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-amber-900">Immediate Action: Deposit Escrow Funds</h4>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Carrier dispatch is triggered as soon as escrow custody is verified.
                    </p>
                  </div>
                  <Button
                    variant="success"
                    size="md"
                    isLoading={isPaying}
                    onClick={handlePayEscrow}
                    className="shrink-0 font-bold"
                  >
                    <CreditCard className="w-4 h-4 mr-1.5" />
                    Deposit ${(transaction.offer?.currentPrice || transaction.listing?.price)?.toLocaleString()} via Paystack
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Delivery & Carrier Tracker */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                <div>
                  <CardTitle>Logistics & Carrier Milestone</CardTitle>
                  <p className="text-xs text-slate-500">AutoTrust coordinated secure transport</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block font-medium">Assigned Carrier</span>
                  <span className="font-semibold text-slate-900 text-sm">
                    {transaction.deliveryOrder?.carrierName || 'AutoTrust Premier Logistics Network'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block font-medium">Tracking Reference</span>
                  <span className="font-mono font-semibold text-slate-900 text-sm">
                    {transaction.deliveryOrder?.trackingNumber || 'PENDING_CARRIER_ASSIGNMENT'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Right Column: Documents & Vehicle Card Summary */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Documents Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-700" />
                <CardTitle>Transaction Documents</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Inspection Dossier</span>
                </div>
                <span className="text-emerald-700 font-bold">Verified</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Escrow Agreement</span>
                </div>
                <span className="text-emerald-700 font-bold">Active</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Title Transfer Bill</span>
                </div>
                <span className="text-slate-500">In Prep</span>
              </div>
            </CardContent>
          </Card>

          {/* Safety Notice */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-2 text-xs text-emerald-950">
            <h4 className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              AutoTrust Buyer Shield Guarantee
            </h4>
            <p className="text-[11px] leading-relaxed text-emerald-900">
              You have 24 hours after physical vehicle delivery to verify condition against the inspection report before funds are released to the consignor.
            </p>
          </div>

        </div>

      </div>

      {/* Modal: Open Dispute */}
      <Modal
        isOpen={disputeModalOpen}
        onClose={() => setDisputeModalOpen(false)}
        title="Initiate Formal Transaction Dispute"
        description="Opening a dispute immediately freezes escrow fund release and alerts platform compliance officers."
      >
        <form onSubmit={handleOpenDispute} className="space-y-4">
          {disputeError && <Alert variant="error">{disputeError}</Alert>}
          {disputeSuccess && <Alert variant="success">{disputeSuccess}</Alert>}

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
              Dispute Category
            </label>
            <Select
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              options={[
                { value: 'TRANSIT_DAMAGE', label: 'Transit / Delivery Damage' },
                { value: 'UNDISCLOSED_MECHANICAL_DEFECT', label: 'Undisclosed Mechanical Defect' },
                { value: 'TITLE_DOCUMENTATION_DEFECT', label: 'Title / Registration Discrepancy' },
                { value: 'MISMATCHED_SPECIFICATIONS', label: 'Vehicle Differs from Inspection Report' },
                { value: 'OTHER', label: 'Other Serious Grievance' },
              ]}
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
              Detailed Description & Evidence Summary
            </label>
            <Textarea
              required
              rows={4}
              placeholder="Describe the discrepancy in detail. Platform staff will request photo/video uploads."
              value={disputeDesc}
              onChange={(e) => setDisputeDesc(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
              Claim Amount Requested ($ USD, optional)
            </label>
            <Input
              type="number"
              placeholder="e.g. 2500 for repair compensation, or leave blank for full escrow return"
              value={disputeClaimAmount}
              onChange={(e) => setDisputeClaimAmount(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDisputeModalOpen(false)}
              disabled={disputeLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={disputeLoading}
            >
              Submit Formal Claim
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
