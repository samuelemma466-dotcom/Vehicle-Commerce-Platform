'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { CreditCard, ArrowRight, ShieldCheck, Truck, CheckCircle2 } from 'lucide-react';

export default function BuyerTransactionsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTransactions = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.transactions.list();
      if (res.success && res.data?.transactions) {
        setTransactions(res.data.transactions);
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load transactions', err);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      loadTransactions();
    }
  }, [authLoading, loadTransactions]);

  return (
    <DashboardLayout
      title="Escrow & Transactions"
      subtitle="Track your vehicle purchases through payment custody, inspection sign-off, and carrier delivery"
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : transactions.length > 0 ? (
        <div className="space-y-4">
          {transactions.map((txn) => {
            const vehicle = txn.listing?.vehicle;
            const price = txn.offer?.currentPrice || txn.listing?.price;

            return (
              <div
                key={txn.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {txn.reference}
                      </span>
                      <Badge variant={txn.transactionStatus === 'COMPLETED' ? 'success' : 'info'} size="sm">
                        {txn.transactionStatus}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">
                      {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : txn.listing?.title || 'Vehicle Purchase'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Initiated on {new Date(txn.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-slate-400 block font-medium">Agreed Escrow Amount</span>
                    <span className="text-base font-extrabold text-emerald-700">
                      ${Number(price)?.toLocaleString() || '0'} USD
                    </span>
                  </div>

                  <Link href={`/buyer/transactions/${txn.id}`}>
                    <Button variant="primary" size="sm">
                      View Dossier <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<CreditCard className="w-10 h-10 text-slate-300" />}
          title="No active transactions"
          description="When you accept an offer, a transaction with escrow protection will be opened automatically."
          actionLabel="Browse Marketplace"
          onAction={() => (window.location.href = '/marketplace')}
        />
      )}
    </DashboardLayout>
  );
}
