'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import {
  Tag,
  CreditCard,
  MessageSquare,
  Bookmark,
  ShieldCheck,
  ArrowRight,
  Car,
  Clock,
  CheckCircle2,
} from 'lucide-react';

export default function BuyerDashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    activeOffers: 0,
    activeTransactions: 0,
    inquiries: 0,
    savedVehicles: 0,
  });
  const [transactions, setTransactions] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [txnRes, offerRes, convRes] = await Promise.all([
        api.transactions.list({ limit: 5 }),
        api.offers.list({ limit: 5 }),
        api.conversations.list(),
      ]);

      if (txnRes.success && txnRes.data?.transactions) {
        setTransactions(txnRes.data.transactions);
        const activeTxns = txnRes.data.transactions.filter(
          (t: any) => t.transactionStatus !== 'COMPLETED' && t.transactionStatus !== 'CANCELLED'
        ).length;
        setStats((prev) => ({ ...prev, activeTransactions: activeTxns }));
      }

      if (offerRes.success && offerRes.data?.offers) {
        setOffers(offerRes.data.offers);
        const pending = offerRes.data.offers.filter((o: any) => o.offerStatus === 'PENDING' || o.offerStatus === 'COUNTERED').length;
        setStats((prev) => ({ ...prev, activeOffers: pending }));
      }

      if (convRes.success && convRes.data?.conversations) {
        setStats((prev) => ({ ...prev, inquiries: convRes.data.conversations.length }));
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load buyer dashboard data', err);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      loadData();
    }
  }, [authLoading, loadData]);

  return (
    <DashboardLayout
      title="Buyer Workspace"
      subtitle="Track your vehicle inquiries, platform-mediated offers, and escrow transactions"
      actions={
        <Link href="/marketplace">
          <Button variant="primary" size="sm">
            <Car className="w-4 h-4 mr-1.5" />
            Explore Inventory
          </Button>
        </Link>
      }
    >
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Offers"
          value={isLoading ? '...' : stats.activeOffers}
          subtext="Under platform mediation"
          icon={<Tag className="w-4 h-4 text-amber-600" />}
        />
        <StatCard
          title="In Escrow / Active Txns"
          value={isLoading ? '...' : stats.activeTransactions}
          subtext="Funds protected by platform"
          icon={<CreditCard className="w-4 h-4 text-emerald-600" />}
        />
        <StatCard
          title="Platform Inquiries"
          value={isLoading ? '...' : stats.inquiries}
          subtext="Protected communication"
          icon={<MessageSquare className="w-4 h-4 text-blue-600" />}
        />
        <StatCard
          title="Trust Guarantee"
          value="100% Escrow"
          subtext="Zero peer-to-peer risk"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-600" />}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active Transactions Table */}
        <div className="lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle>Active Transactions & Escrow</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">Real-time status of your vehicle purchases</p>
              </div>
              <Link href="/buyer/transactions" className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : transactions.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {transactions.map((txn) => (
                    <div key={txn.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-900 block">
                          {txn.reference}
                        </span>
                        <span className="text-xs text-slate-500">
                          {txn.listing?.vehicle
                            ? `${txn.listing.vehicle.year} ${txn.listing.vehicle.make} ${txn.listing.vehicle.model}`
                            : txn.listing?.title || 'Vehicle Transaction'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <Badge variant={txn.transactionStatus === 'COMPLETED' ? 'success' : 'info'}>
                          {txn.transactionStatus}
                        </Badge>
                        <Link href={`/buyer/transactions/${txn.id}`}>
                          <Button variant="outline" size="sm" className="text-xs">
                            Manage
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs">
                  <Car className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  No active transactions. When your offer is accepted, your transaction tracker will appear here.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Offers List */}
        <div className="lg:col-span-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle>Recent Offers</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">Negotiation tracker</p>
              </div>
              <Link href="/buyer/offers" className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">
                All Offers
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : offers.length > 0 ? (
                <div className="space-y-3">
                  {offers.map((offer) => (
                    <div key={offer.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-900 block truncate max-w-[130px]">
                          {offer.listing?.vehicle ? `${offer.listing.vehicle.make} ${offer.listing.vehicle.model}` : 'Vehicle Offer'}
                        </span>
                        <span className="text-emerald-700 font-bold">
                          ${(offer.currentPrice || offer.offeredAmount)?.toLocaleString()}
                        </span>
                      </div>
                      <Badge variant={offer.offerStatus === 'ACCEPTED' ? 'success' : offer.offerStatus === 'PENDING' ? 'warning' : 'neutral'}>
                        {offer.offerStatus}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs">
                  <Tag className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  No active offers submitted yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </DashboardLayout>
  );
}
