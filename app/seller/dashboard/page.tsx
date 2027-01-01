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
  Car,
  Tag,
  CreditCard,
  PlusCircle,
  ClipboardPaste,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export default function SellerDashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    activeInventory: 0,
    pendingInspection: 0,
    incomingOffers: 0,
    salesInEscrow: 0,
  });
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [vehRes, offerRes, txnRes] = await Promise.all([
        api.vehicles.list({ limit: 5 }),
        api.offers.list({ limit: 5 }),
        api.transactions.list({ limit: 5 }),
      ]);

      if (vehRes.success && vehRes.data?.vehicles) {
        setVehicles(vehRes.data.vehicles);
        setStats((prev) => ({
          ...prev,
          activeInventory: vehRes.data.vehicles.filter((v: any) => v.status === 'PUBLISHED').length,
          pendingInspection: vehRes.data.vehicles.filter((v: any) => v.status === 'UNDER_INSPECTION' || v.status === 'SUBMITTED').length,
        }));
      }

      if (offerRes.success && offerRes.data?.offers) {
        setOffers(offerRes.data.offers);
        setStats((prev) => ({
          ...prev,
          incomingOffers: offerRes.data.offers.filter((o: any) => o.offerStatus === 'PENDING').length,
        }));
      }

      if (txnRes.success && txnRes.data?.transactions) {
        setStats((prev) => ({
          ...prev,
          salesInEscrow: txnRes.data.transactions.filter((t: any) => t.transactionStatus === 'IN_ESCROW').length,
        }));
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load seller dashboard data', err);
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
      title="Dealer & Consignor Hub"
      subtitle="Manage your vehicle fleet, certified inspections, buyer offers, and escrow payouts"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link href="/seller/import">
            <Button variant="outline" size="sm">
              <ClipboardPaste className="w-4 h-4 mr-1.5" />
              Smart Import
            </Button>
          </Link>
          <Link href="/seller/vehicles/new">
            <Button variant="primary" size="sm">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Consign New Vehicle
            </Button>
          </Link>
        </div>
      }
    >
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Published"
          value={isLoading ? '...' : stats.activeInventory}
          subtext="Live on global exchange"
          icon={<Car className="w-4 h-4 text-emerald-600" />}
        />
        <StatCard
          title="Inspection Queue"
          value={isLoading ? '...' : stats.pendingInspection}
          subtext="Awaiting platform inspection"
          icon={<Clock className="w-4 h-4 text-amber-600" />}
        />
        <StatCard
          title="Incoming Offers"
          value={isLoading ? '...' : stats.incomingOffers}
          subtext="Pending your decision"
          icon={<Tag className="w-4 h-4 text-blue-600" />}
        />
        <StatCard
          title="In Escrow Custody"
          value={isLoading ? '...' : stats.salesInEscrow}
          subtext="Guaranteed payout upon delivery"
          icon={<CreditCard className="w-4 h-4 text-purple-600" />}
        />
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Consigned Vehicles Overview */}
        <div className="lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle>Recent Vehicle Submissions</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">Lifecycle status across inspection and publication</p>
              </div>
              <Link href="/seller/vehicles" className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1">
                View All Fleet <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : vehicles.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {vehicles.map((v) => (
                    <div key={v.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs sm:text-sm">
                            {v.year} {v.make} {v.model}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">VIN: {v.vin}</span>
                        </div>
                        <span className="text-xs text-slate-500">
                          {v.category.replace('_', ' ')} • {v.mileage?.toLocaleString()} {v.mileageUnit || 'km'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <Badge
                          variant={
                            v.status === 'PUBLISHED'
                              ? 'success'
                              : v.status === 'UNDER_INSPECTION'
                              ? 'warning'
                              : 'info'
                          }
                          size="sm"
                        >
                          {v.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs">
                  <Car className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  No vehicles consigned yet. Click &quot;Consign New Vehicle&quot; to list a car, truck, or commercial fleet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Incoming Offers to Review */}
        <div className="lg:col-span-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle>Incoming Offers</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">Mediated buyer proposals</p>
              </div>
              <Link href="/seller/offers" className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">
                Manage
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
                        <span className="font-semibold text-slate-900 block truncate max-w-[120px]">
                          {offer.listing?.vehicle ? `${offer.listing.vehicle.make} ${offer.listing.vehicle.model}` : 'Vehicle'}
                        </span>
                        <span className="text-emerald-700 font-bold">
                          ${(offer.currentPrice || offer.offeredAmount)?.toLocaleString()}
                        </span>
                      </div>
                      <Badge variant={offer.offerStatus === 'PENDING' ? 'warning' : 'neutral'} size="sm">
                        {offer.offerStatus}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs">
                  <Tag className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  No pending buyer offers at this time.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </DashboardLayout>
  );
}
