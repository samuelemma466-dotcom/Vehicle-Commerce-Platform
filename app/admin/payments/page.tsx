'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Alert } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api-client';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Search,
  ExternalLink,
  ShieldCheck,
  Building,
  User,
  FileText,
  AlertTriangle,
  Clock,
} from 'lucide-react';

export default function AdminPaymentsPage() {
  const [attempts, setAttempts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Review Modal State
  const [selectedAttempt, setSelectedAttempt] = useState<any | null>(null);
  const [reviewAction, setReviewAction] = useState<'APPROVE' | 'REJECT' | 'REQUEST_EVIDENCE' | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [evidenceInstructions, setEvidenceInstructions] = useState('');
  const [verifiedAmount, setVerifiedAmount] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPayments = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.admin.payments.list({
        status: statusFilter,
        search: searchQuery,
      });
      if (res.success && res.data?.attempts) {
        setAttempts(res.data.attempts);
      } else {
        setAttempts([]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load payments');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPayments();
  };

  const openReviewModal = (attempt: any, action: 'APPROVE' | 'REJECT' | 'REQUEST_EVIDENCE') => {
    setSelectedAttempt(attempt);
    setReviewAction(action);
    setReviewNotes('');
    setRejectionReason('');
    setEvidenceInstructions('');
    setVerifiedAmount(attempt.amount ? String(attempt.amount) : '');
  };

  const closeReviewModal = () => {
    setSelectedAttempt(null);
    setReviewAction(null);
    setReviewNotes('');
    setRejectionReason('');
    setEvidenceInstructions('');
    setVerifiedAmount('');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAttempt || !reviewAction) return;

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await api.admin.payments.verify(selectedAttempt.id, {
        decision: reviewAction,
        notes: reviewNotes,
        rejectionReason: reviewAction === 'REJECT' ? rejectionReason : undefined,
        evidenceInstructions: reviewAction === 'REQUEST_EVIDENCE' ? evidenceInstructions : undefined,
        verifiedAmount: reviewAction === 'APPROVE' && verifiedAmount ? Number(verifiedAmount) : undefined,
      });

      if (res.success) {
        setSuccessMessage(
          reviewAction === 'APPROVE'
            ? 'Payment verified and credited to escrow ledger successfully.'
            : reviewAction === 'REJECT'
            ? 'Payment proof rejected and buyer notified.'
            : 'Additional evidence requested from buyer.'
        );
        closeReviewModal();
        await fetchPayments();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit payment review decision');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getVerificationBadge = (attempt: any) => {
    const resp = attempt.gatewayResponse || {};
    const state = resp.verificationState || attempt.status;

    if (attempt.status === 'SUCCESS' || state === 'VERIFIED_AND_ESCROWED') {
      return <Badge variant="success">Verified in Escrow</Badge>;
    }
    if (attempt.status === 'FAILED' || state === 'REJECTED') {
      return <Badge variant="danger">Rejected</Badge>;
    }
    if (state === 'REQUIRES_EVIDENCE') {
      return <Badge variant="warning">Evidence Requested</Badge>;
    }
    if (state === 'PENDING_ADMIN_REVIEW' || attempt.status === 'PENDING') {
      return <Badge variant="warning">Pending Admin Review</Badge>;
    }
    return <Badge variant="neutral">{attempt.status}</Badge>;
  };

  return (
    <DashboardLayout
      title="Direct Bank Transfer Verification"
      subtitle="Audit, verify, and credit buyer company bank wire payments directly into fiduciary escrow."
      requiredRole={['SUPER_ADMIN', 'PLATFORM_ADMIN', 'PLATFORM_STAFF']}
    >
      <div className="space-y-6">
        {successMessage && <Alert variant="success">{successMessage}</Alert>}
        {error && <Alert variant="error">{error}</Alert>}

        {/* Filters and Search Bar */}
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
            <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 max-w-md">
              <Input
                placeholder="Search reference, transaction #, or buyer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
              <Button type="submit" variant="secondary" size="md">
                <Search className="w-4 h-4" />
              </Button>
            </form>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              {['ALL', 'PENDING', 'SUCCESS', 'FAILED'].map((s) => (
                <Button
                  key={s}
                  variant={statusFilter === s ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(s)}
                  className="whitespace-nowrap"
                >
                  {s === 'ALL' ? 'All Payments' : s === 'SUCCESS' ? 'Verified' : s === 'PENDING' ? 'Pending Review' : 'Rejected'}
                </Button>
              ))}
            </div>
          </div>
        </Card>

        {/* Payments Table / Cards */}
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        ) : attempts.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
              <CreditCard className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No bank transfer payments found</h3>
            <p className="text-xs text-slate-500 mt-1">
              When buyers submit company bank transfer wire receipts, they will queue here for finance verification.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {attempts.map((attempt) => {
              const payment = attempt.payment || {};
              const transaction = payment.transaction || {};
              const resp = attempt.gatewayResponse || {};
              const isPending = attempt.status === 'PENDING' || resp.verificationState === 'PENDING_ADMIN_REVIEW';

              return (
                <Card key={attempt.id} className="p-5 hover:border-slate-300 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    
                    {/* Main Details */}
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                          {attempt.gatewayReference}
                        </span>
                        {getVerificationBadge(attempt)}
                        <span className="text-xs text-slate-500">
                          TX: <span className="font-semibold text-slate-700">#{transaction.reference || 'N/A'}</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-1">
                        <div>
                          <span className="text-slate-400 block font-medium">Wire Amount</span>
                          <span className="text-sm font-bold text-emerald-700">
                            ${Number(attempt.amount || 0).toLocaleString()} USD
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Sender Bank & Name</span>
                          <span className="font-semibold text-slate-800">
                            {resp.senderBankName || 'N/A'} ({resp.senderAccountName || 'N/A'})
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Bank Wire Ref</span>
                          <span className="font-mono text-slate-700 font-medium">
                            {resp.transferReference || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Submitted At</span>
                          <span className="text-slate-600">
                            {resp.submittedAt ? new Date(resp.submittedAt).toLocaleString() : new Date(attempt.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Notes & Evidence Links */}
                      {(resp.proofDocumentUrl || resp.proofNotes || resp.adminReview) && (
                        <div className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1.5 mt-2">
                          {resp.proofDocumentUrl && (
                            <div className="flex items-center gap-1.5 text-blue-600 font-medium">
                              <FileText className="w-3.5 h-3.5" />
                              <a
                                href={resp.proofDocumentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="underline hover:text-blue-800 flex items-center gap-1"
                              >
                                View Submitted Payment Proof / Wire Slip <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          )}
                          {resp.proofNotes && (
                            <p className="text-slate-600">
                              <span className="font-semibold text-slate-700">Buyer Notes:</span> {resp.proofNotes}
                            </p>
                          )}
                          {resp.adminReview && (
                            <p className="text-slate-700 border-t border-slate-200 pt-1 mt-1">
                              <span className="font-semibold">Audit Review:</span> {resp.adminReview.decision} by Admin on{' '}
                              {new Date(resp.adminReview.reviewedAt).toLocaleString()}
                              {resp.adminReview.notes && ` — "${resp.adminReview.notes}"`}
                              {resp.adminReview.rejectionReason && ` — Reason: "${resp.adminReview.rejectionReason}"`}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0">
                      {isPending ? (
                        <>
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => openReviewModal(attempt, 'APPROVE')}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" /> Approve & Escrow
                          </Button>
                          <Button
                            variant="warning"
                            size="sm"
                            onClick={() => openReviewModal(attempt, 'REQUEST_EVIDENCE')}
                          >
                            <HelpCircle className="w-4 h-4 mr-1" /> Request Evidence
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => openReviewModal(attempt, 'REJECT')}
                          >
                            <XCircle className="w-4 h-4 mr-1" /> Reject
                          </Button>
                        </>
                      ) : (
                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-500">Processed</span>
                        </div>
                      )}
                    </div>

                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Verification / Review Decision Modal */}
      <Modal
        isOpen={!!selectedAttempt && !!reviewAction}
        onClose={closeReviewModal}
        title={
          reviewAction === 'APPROVE'
            ? 'Verify & Escrow Bank Transfer'
            : reviewAction === 'REJECT'
            ? 'Reject Bank Transfer Proof'
            : 'Request Additional Payment Evidence'
        }
        description={
          reviewAction === 'APPROVE'
            ? 'Confirming this bank wire will immediately advance transaction status, post double-entry ledger records, and lock funds in platform escrow.'
            : reviewAction === 'REJECT'
            ? 'Rejecting will mark the attempt as failed and notify the buyer with the reason provided.'
            : 'Notify buyer with instructions for the required additional banking documents.'
        }
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          {selectedAttempt && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Reference:</span>
                <span className="font-mono font-bold text-slate-900">{selectedAttempt.gatewayReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bank Wire Ref:</span>
                <span className="font-mono text-slate-900">{selectedAttempt.gatewayResponse?.transferReference || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Submitted Amount:</span>
                <span className="font-bold text-emerald-700">${Number(selectedAttempt.amount).toLocaleString()} USD</span>
              </div>
            </div>
          )}

          {reviewAction === 'APPROVE' && (
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Verified Amount Credited ($ USD)
              </label>
              <Input
                type="number"
                required
                value={verifiedAmount}
                onChange={(e) => setVerifiedAmount(e.target.value)}
                placeholder="Enter exact wire amount credited to company account"
              />
            </div>
          )}

          {reviewAction === 'REJECT' && (
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Rejection Reason (Sent to Buyer)
              </label>
              <Input
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Wire reference could not be verified on AutoTrust bank clearing."
              />
            </div>
          )}

          {reviewAction === 'REQUEST_EVIDENCE' && (
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Evidence Instructions (Sent to Buyer)
              </label>
              <Textarea
                required
                rows={3}
                value={evidenceInstructions}
                onChange={(e) => setEvidenceInstructions(e.target.value)}
                placeholder="e.g. Please upload an official bank PDF receipt or transaction statement with the reference number visible."
              />
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Internal Administrative Audit Notes (Optional)
            </label>
            <Textarea
              rows={2}
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder="e.g. Verified via Citibank Corporate Portal transaction batch #98102"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={closeReviewModal}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={reviewAction === 'APPROVE' ? 'success' : reviewAction === 'REJECT' ? 'danger' : 'warning'}
              size="sm"
              isLoading={isSubmitting}
            >
              {reviewAction === 'APPROVE' ? 'Confirm & Escrow Funds' : reviewAction === 'REJECT' ? 'Reject Wire' : 'Send Request'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
