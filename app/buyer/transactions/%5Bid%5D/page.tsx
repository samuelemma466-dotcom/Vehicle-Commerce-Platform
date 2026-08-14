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
  Copy,
  Building,
  UploadCloud,
  Check,
  HelpCircle,
  XCircle,
  ExternalLink,
  Clock,
} from 'lucide-react';

interface Props {
  params: Promise<{ id: string }>;
}

export default function BuyerTransactionDetailsPage({ params }: Props) {
  const resolvedParams = use(params);
  const transactionId = resolvedParams.id;

  const [transaction, setTransaction] = useState<any>(null);
  const [bankInfo, setBankInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bank Transfer Proof Modal
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [senderBankName, setSenderBankName] = useState('');
  const [senderAccountName, setSenderAccountName] = useState('');
  const [senderAccountNumber, setSenderAccountNumber] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [proofDocumentUrl, setProofDocumentUrl] = useState('');
  const [proofNotes, setProofNotes] = useState('');
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);
  const [proofSuccess, setProofSuccess] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);

  // Copy Reference Feedback
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedAcc, setCopiedAcc] = useState(false);

  // Dispute Modal
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('TRANSIT_DAMAGE');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [disputeClaimAmount, setDisputeClaimAmount] = useState('');
  const [disputeLoading, setDisputeLoading] = useState(false);
  const [disputeSuccess, setDisputeSuccess] = useState<string | null>(null);
  const [disputeError, setDisputeError] = useState<string | null>(null);

  const fetchTransactionAndBankInfo = React.useCallback(async () => {
    try {
      const [txRes, bankRes] = await Promise.allSettled([
        api.transactions.get(transactionId),
        api.payments.getInstructions(transactionId),
      ]);

      if (txRes.status === 'fulfilled' && txRes.value.success && txRes.value.data?.transaction) {
        setTransaction(txRes.value.data.transaction);
      } else {
        setError('Transaction not found');
      }

      if (bankRes.status === 'fulfilled' && bankRes.value.success && bankRes.value.data) {
        setBankInfo(bankRes.value.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load transaction');
    } finally {
      setIsLoading(false);
    }
  }, [transactionId]);

  useEffect(() => {
    fetchTransactionAndBankInfo();
  }, [fetchTransactionAndBankInfo]);

  const handleCopyReference = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleCopyAccount = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 2000);
  };

  const openProofModal = () => {
    const defaultAmount =
      transaction?.payment?.remainingAmount ||
      transaction?.payment?.requiredAmount ||
      transaction?.offer?.currentPrice ||
      transaction?.listing?.price ||
      '';
    setPaidAmount(String(defaultAmount));
    setProofError(null);
    setProofSuccess(null);
    setProofModalOpen(true);
  };

  const handleSubmitBankTransferProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingProof(true);
    setProofError(null);
    setProofSuccess(null);

    try {
      const res = await api.payments.submitProof({
        transactionId,
        senderBankName,
        senderAccountName,
        senderAccountNumber: senderAccountNumber || undefined,
        transferReference,
        paidAmount: Number(paidAmount),
        proofDocumentUrl: proofDocumentUrl || undefined,
        proofNotes: proofNotes || undefined,
      });

      if (res.success) {
        setProofSuccess('Payment proof submitted successfully! AutoTrust finance staff are auditing the bank wire.');
        setTimeout(() => {
          setProofModalOpen(false);
          fetchTransactionAndBankInfo();
        }, 1800);
      }
    } catch (err: any) {
      setProofError(err.message || 'Failed to submit payment proof');
    } finally {
      setIsSubmittingProof(false);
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
          fetchTransactionAndBankInfo();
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
  const paymentRecord = transaction.payment;
  const latestAttempt = bankInfo?.latestAttempt || paymentRecord?.attempts?.[0];
  const gatewayResp = latestAttempt?.gatewayResponse || {};
  const verificationState = gatewayResp.verificationState || latestAttempt?.status;

  const isAwaitingPayment =
    !paymentRecord ||
    paymentRecord.paymentStatus === 'INITIATED' ||
    (paymentRecord.paymentStatus === 'PENDING' && !gatewayResp.submittedAt);

  const isPendingReview =
    verificationState === 'PENDING_ADMIN_REVIEW' ||
    (latestAttempt?.status === 'PENDING' && gatewayResp.submittedAt && verificationState !== 'REQUIRES_EVIDENCE');

  const isRequiresEvidence = verificationState === 'REQUIRES_EVIDENCE';
  const isRejected = latestAttempt?.status === 'FAILED' || verificationState === 'REJECTED';
  const isVerifiedInEscrow = paymentRecord?.paymentStatus === 'SUCCESS' || verificationState === 'VERIFIED_AND_ESCROWED';

  const paymentReference =
    bankInfo?.paymentReference ||
    `AT-PAY-${(transaction.reference || 'TX').replace(/[^a-zA-Z0-9]/g, '')}-${transaction.id.slice(0, 6).toUpperCase()}`;

  const companyBank = bankInfo?.bankDetails || {
    bankName: 'AutoTrust Escrow Reserve Bank',
    accountName: 'AutoTrust Global Fiduciary & Escrow Ltd',
    accountNumber: '0982347102',
    routingCode: 'ATUST-099',
    swiftBic: 'ATUSTUS33',
    currency: 'USD',
    transferInstructions:
      'Transfer the exact vehicle price/escrow amount directly to the AutoTrust corporate account. Ensure you include your UNIQUE PAYMENT REFERENCE as the payment description/narration. Submit proof of transfer with your bank transaction receipt below.',
  };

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
      {/* 4-Pillar Milestone Tracker */}
      <TransactionTimeline transaction={transaction} />

      {/* Main Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Direct Company Bank Transfer Escrow Custody & Logistics */}
        <div className="lg:col-span-8 space-y-6">

          {/* Escrow Custody & Bank Transfer Box */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-emerald-600" />
                  <div>
                    <CardTitle>Direct Company Bank Transfer Escrow</CardTitle>
                    <p className="text-xs text-slate-500">
                      Funds are held in AutoTrust regulated fiduciary trust until physical vehicle delivery verification.
                    </p>
                  </div>
                </div>
                {isVerifiedInEscrow ? (
                  <Badge variant="success">FUNDS ESCROWED & SECURED</Badge>
                ) : isPendingReview ? (
                  <Badge variant="warning">PROOF UNDER AUDIT</Badge>
                ) : isRequiresEvidence ? (
                  <Badge variant="warning">EVIDENCE REQUESTED</Badge>
                ) : isRejected ? (
                  <Badge variant="danger">PROOF REJECTED</Badge>
                ) : (
                  <Badge variant="warning">PAYMENT REQUIRED</Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-5 pt-4">
              {/* Financial Snapshot */}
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
                    ${(paymentRecord?.paidAmount ? Number(paymentRecord.paidAmount) : 0).toLocaleString()} USD
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Escrow Balance Status</span>
                  <span className="text-sm font-bold text-slate-800">
                    {isVerifiedInEscrow ? 'Secured in Escrow' : isPendingReview ? 'Pending Bank Verification' : 'Awaiting Bank Wire'}
                  </span>
                </div>
              </div>

              {/* Status Specific Notification Banners */}
              {isVerifiedInEscrow && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <h4 className="font-bold text-emerald-900">Escrow Fully Funded & Verified</h4>
                    <p className="text-emerald-800">
                      AutoTrust Finance has confirmed receipt of your company bank transfer. 100% of purchase funds are locked in fiduciary trust. Logistics and delivery coordination are active.
                    </p>
                  </div>
                </div>
              )}

              {isPendingReview && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <h4 className="font-bold text-amber-900">Bank Transfer Proof Under Review</h4>
                    <p className="text-amber-800">
                      You submitted transfer proof for wire ref <span className="font-mono font-bold">{gatewayResp.transferReference}</span>. AutoTrust finance officers are auditing bank clearing to lock funds into escrow.
                    </p>
                  </div>
                </div>
              )}

              {isRequiresEvidence && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <HelpCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <h4 className="font-bold text-amber-900">Additional Payment Evidence Requested</h4>
                      <p className="text-amber-800">
                        {gatewayResp.adminReview?.evidenceInstructions ||
                          'Please upload an official stamped bank deposit receipt or PDF statement showing the wire reference.'}
                      </p>
                    </div>
                  </div>
                  <Button variant="primary" size="sm" onClick={openProofModal} className="font-bold">
                    <UploadCloud className="w-4 h-4 mr-1.5" /> Resubmit Updated Proof
                  </Button>
                </div>
              )}

              {isRejected && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <h4 className="font-bold text-rose-900">Payment Proof Verification Unsuccessful</h4>
                      <p className="text-rose-800">
                        Reason: {gatewayResp.adminReview?.rejectionReason || 'Bank wire was not matched on corporate ledger.'}
                      </p>
                    </div>
                  </div>
                  <Button variant="danger" size="sm" onClick={openProofModal} className="font-bold">
                    <UploadCloud className="w-4 h-4 mr-1.5" /> Resubmit Bank Wire Proof
                  </Button>
                </div>
              )}

              {/* Official Company Bank Account Details Card */}
              {!isVerifiedInEscrow && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Building className="w-5 h-5 text-slate-800" />
                      <h4 className="text-sm font-bold text-slate-900">Official AutoTrust Bank Wire Instructions</h4>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Verified Escrow Account
                    </span>
                  </div>

                  {/* Unique Payment Reference Box */}
                  <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-1">
                    <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider block">
                      Mandatory Payment Narration / Wire Reference:
                    </span>
                    <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-indigo-100">
                      <span className="font-mono text-sm font-bold text-indigo-900 select-all">
                        {paymentReference}
                      </span>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCopyReference(paymentReference)}
                        className="text-xs shrink-0"
                      >
                        {copiedRef ? (
                          <>
                            <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 mr-1" /> Copy Reference
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="text-[11px] text-indigo-800 pt-0.5">
                      ⚠️ You <strong>MUST</strong> enter this exact reference in your bank wire transfer description.
                    </p>
                  </div>

                  {/* Account Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-slate-400 block font-medium">Bank Name</span>
                      <span className="font-bold text-slate-900 text-sm">{companyBank.bankName}</span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-slate-400 block font-medium">Beneficiary / Account Name</span>
                      <span className="font-bold text-slate-900 text-sm">{companyBank.accountName}</span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 block font-medium">Account Number</span>
                        <button
                          onClick={() => handleCopyAccount(companyBank.accountNumber)}
                          className="text-[11px] text-blue-600 hover:text-blue-800 flex items-center gap-0.5 font-semibold"
                        >
                          {copiedAcc ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          {copiedAcc ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <span className="font-mono font-bold text-slate-900 text-sm">{companyBank.accountNumber}</span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-slate-400 block font-medium">Routing / SWIFT Code</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {companyBank.routingCode} / {companyBank.swiftBic}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-slate-500">
                      After initiating the wire transfer from your bank, click below to upload your transaction confirmation receipt.
                    </p>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={openProofModal}
                      className="font-bold w-full sm:w-auto shrink-0 shadow-sm"
                    >
                      <UploadCloud className="w-4 h-4 mr-2" />
                      {isPendingReview ? 'Update Payment Proof' : 'I Have Transferred — Submit Proof'}
                    </Button>
                  </div>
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
                  <span className="font-medium text-slate-800">Bank Transfer Escrow Contract</span>
                </div>
                <span className="text-emerald-700 font-bold">Active</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Title Transfer Bill</span>
                </div>
                <span className="text-slate-500">{isVerifiedInEscrow ? 'In Progress' : 'Pending Escrow'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Safety Notice */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-2 text-xs text-emerald-950">
            <h4 className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              AutoTrust Direct Escrow Protection
            </h4>
            <p className="text-[11px] leading-relaxed text-emerald-900">
              All payments are made directly to the AutoTrust corporate escrow account. You have 24 hours after physical vehicle delivery to verify condition against the inspection report before funds are released to the consignor.
            </p>
          </div>
        </div>
      </div>

      {/* Modal: Submit Bank Transfer Proof */}
      <Modal
        isOpen={proofModalOpen}
        onClose={() => setProofModalOpen(false)}
        title="Submit Bank Transfer Confirmation"
        description="Provide details and upload proof of your direct company bank wire. AutoTrust finance officers will verify with bank clearing."
      >
        <form onSubmit={handleSubmitBankTransferProof} className="space-y-4">
          {proofError && <Alert variant="error">{proofError}</Alert>}
          {proofSuccess && <Alert variant="success">{proofSuccess}</Alert>}

          <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-600">Company Escrow Account:</span>
              <span className="font-semibold text-indigo-900">{companyBank.bankName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Payment Reference:</span>
              <span className="font-mono font-bold text-indigo-900">{paymentReference}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Your Sender Bank Name *
              </label>
              <Input
                required
                placeholder="e.g. JPMorgan Chase, Wells Fargo"
                value={senderBankName}
                onChange={(e) => setSenderBankName(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Sender Account Name *
              </label>
              <Input
                required
                placeholder="e.g. Johnathan Doe"
                value={senderAccountName}
                onChange={(e) => setSenderAccountName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Bank Wire Reference / Transaction ID *
              </label>
              <Input
                required
                placeholder="e.g. WIRE-8819230198"
                value={transferReference}
                onChange={(e) => setTransferReference(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Amount Transferred ($ USD) *
              </label>
              <Input
                type="number"
                required
                placeholder="e.g. 189000"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Receipt / Statement Document URL (Optional)
            </label>
            <Input
              type="url"
              placeholder="https://... or uploaded slip image URL"
              value={proofDocumentUrl}
              onChange={(e) => setProofDocumentUrl(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Additional Transfer Notes (Optional)
            </label>
            <Textarea
              rows={2}
              placeholder="Any additional bank clearing notes or branch information"
              value={proofNotes}
              onChange={(e) => setProofNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setProofModalOpen(false)}
              disabled={isSubmittingProof}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmittingProof}
              className="font-bold"
            >
              Submit Proof for Verification
            </Button>
          </div>
        </form>
      </Modal>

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
