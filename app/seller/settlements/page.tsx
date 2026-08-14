'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CreditCard,
  DollarSign,
  Clock,
  CheckCircle2,
  Lock,
  ArrowDownLeft,
  Building,
} from 'lucide-react';

export default function SellerSettlementsPage() {
  const settlements = [
    {
      id: 'stl-1',
      reference: 'STL-882910',
      vehicle: '2023 Porsche 911 GT3 (VIN: WP0AC2A95PS281902)',
      grossSale: 189000,
      platformFee: 4725,
      netPayout: 184275,
      status: 'ESCROW_HELD',
      payoutDate: 'Pending Delivery (Est. Aug 15, 2026)',
      bankAccount: 'JPMorgan Chase (**** 4891)',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Settlements & Escrow Payouts</h1>
            <p className="text-sm text-slate-500">
              Track vehicle sales proceeds held in platform fiduciary escrow, transaction fee deductions, and wire disbursements.
            </p>
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
            <Lock className="w-3.5 h-3.5 mr-1" />
            Guaranteed Fiduciary Settlement
          </Badge>
        </div>

        {/* Financial Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Escrow Held Proceeds</span>
            <p className="text-2xl font-bold text-slate-900 mt-2">$184,275.00 USD</p>
            <p className="text-xs text-slate-500 mt-1">Released upon buyer delivery inspection</p>
          </Card>

          <Card className="p-4 border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Lifetime Disbursed</span>
            <p className="text-2xl font-bold text-slate-900 mt-2">$420,500.00 USD</p>
            <p className="text-xs text-slate-500 mt-1">Direct wire transfers to authorized bank</p>
          </Card>

          <Card className="p-4 border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Disbursement Account</span>
            <p className="text-sm font-bold text-slate-900 mt-2">JPMorgan Chase Checking</p>
            <p className="text-xs text-slate-500 mt-1">Account ending in •••• 4891 (Verified)</p>
          </Card>
        </div>

        {/* Settlement Ledger Table */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-bold text-slate-900">
              Settlement & Escrow Ledger
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {settlements.map((s) => (
                <div key={s.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">{s.reference}</span>
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">
                        {s.status.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-700 font-medium mt-1">{s.vehicle}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                      <span>Gross Sale: <strong>${s.grossSale.toLocaleString()}</strong></span>
                      <span>•</span>
                      <span>Platform Fee (2.5%): <strong>-${s.platformFee.toLocaleString()}</strong></span>
                      <span>•</span>
                      <span>Net Disbursement: <strong className="text-emerald-700 font-bold">${s.netPayout.toLocaleString()} USD</strong></span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Destination: {s.bankAccount} • {s.payoutDate}
                    </p>
                  </div>

                  <div className="self-end md:self-center">
                    <Button variant="outline" size="sm" className="h-8 text-xs">
                      View Escrow Voucher
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
