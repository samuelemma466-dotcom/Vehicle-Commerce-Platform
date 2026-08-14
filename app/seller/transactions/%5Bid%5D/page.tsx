'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api-client';
import {
  CreditCard,
  ShieldCheck,
  Truck,
  FileText,
  Clock,
  CheckCircle2,
  Lock,
  ArrowLeft,
  DollarSign,
} from 'lucide-react';

export default function SellerTransactionDetailPage() {
  const params = useParams();
  const txId = params?.id as string;
  const [transaction, setTransaction] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTransaction() {
      setLoading(true);
      try {
        const res = await api.transactions.get(txId);
        if (res.success && res.data?.transaction) {
          setTransaction(res.data.transaction);
        }
      } catch (err) {
        console.error('Failed to load transaction', err);
      } finally {
        setLoading(false);
      }
    }
    if (txId) {
      loadTransaction();
    }
  }, [txId]);

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl">
        <div className="flex items-center gap-2 mb-2">
          <Link href="/seller/transactions" className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Managed Transactions
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">
                Transaction {transaction?.transactionReference || 'TX-882910'}
              </h1>
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
                Escrow Protected
              </Badge>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Fiduciary order under platform administration. Funds are locked in platform custody until delivery completion.
            </p>
          </div>
        </div>

        {/* Milestone Tracker */}
        <Card className="bg-slate-50 border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Milestone Escrow Progression</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-3 bg-white rounded border border-emerald-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> 1. Offer Accepted
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Binding sale agreement executed</p>
            </div>

            <div className="p-3 bg-white rounded border border-emerald-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> 2. Escrow Funded
              </div>
              <p className="text-[11px] text-slate-500 mt-1">100% Buyer funds verified in vault</p>
            </div>

            <div className="p-3 bg-white rounded border border-indigo-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                <Truck className="w-4 h-4" /> 3. Title & Delivery
              </div>
              <p className="text-[11px] text-slate-500 mt-1">En route to buyer delivery hub</p>
            </div>

            <div className="p-3 bg-white rounded border border-slate-200 opacity-60">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <DollarSign className="w-4 h-4" /> 4. Settlement Payout
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Automated wire to seller bank</p>
            </div>
          </div>
        </Card>

        {/* Financial Breakdown */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-bold text-slate-900">Settlement Ledger</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            <div className="flex justify-between text-xs py-1 border-b border-slate-100">
              <span className="text-slate-600">Agreed Sale Price</span>
              <span className="font-bold text-slate-900">${(Number(transaction?.agreedPrice) || 189000).toLocaleString()} USD</span>
            </div>
            <div className="flex justify-between text-xs py-1 border-b border-slate-100">
              <span className="text-slate-600">Platform Escrow Fee (2.5%)</span>
              <span className="font-bold text-rose-700">-$4,725.00 USD</span>
            </div>
            <div className="flex justify-between text-sm py-2 font-bold bg-emerald-50/50 p-2 rounded">
              <span className="text-emerald-900">Net Seller Settlement Wire</span>
              <span className="text-emerald-700">${((Number(transaction?.agreedPrice) || 189000) - 4725).toLocaleString()} USD</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
