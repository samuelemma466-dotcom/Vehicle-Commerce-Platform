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
import { PlusCircle, Car, Eye, Wrench, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function SellerVehiclesPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadVehicles = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.vehicles.list();
      if (res.success && res.data?.vehicles) {
        setVehicles(res.data.vehicles);
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load seller vehicles', err);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      loadVehicles();
    }
  }, [authLoading, loadVehicles]);

  return (
    <DashboardLayout
      title="Consigned Inventory"
      subtitle="Track your submitted vehicles through inspection review, approval, and live publication"
      actions={
        <Link href="/seller/vehicles/new">
          <Button variant="primary" size="sm">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Consign Vehicle
          </Button>
        </Link>
      }
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : vehicles.length > 0 ? (
        <div className="space-y-4">
          {vehicles.map((v) => {
            const hasInspection = v.inspectionReport;
            const isPublished = v.status === 'PUBLISHED';

            return (
              <div
                key={v.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Car className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {v.year} {v.make} {v.model} {v.trim || ''}
                      </h3>
                      <Badge
                        variant={
                          isPublished
                            ? 'success'
                            : v.status === 'UNDER_INSPECTION'
                            ? 'warning'
                            : 'neutral'
                        }
                        size="sm"
                      >
                        {v.status}
                      </Badge>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-mono">VIN: {v.vin}</span>
                      <span>•</span>
                      <span>Category: {v.category.replace('_', ' ')}</span>
                      <span>•</span>
                      <span>{v.mileage?.toLocaleString()} {v.mileageUnit || 'km'}</span>
                    </div>

                    {hasInspection && (
                      <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        Certified Inspection Score: {hasInspection.overallScore}/100
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  {v.listing?.id ? (
                    <Link href={`/vehicles/${v.listing.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Live Listing
                      </Button>
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Listing pending inspection</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Car className="w-10 h-10 text-slate-300" />}
          title="No consigned vehicles yet"
          description="Submit your first car, truck, or commercial vehicle for platform inspection and sale."
          actionLabel="Consign New Vehicle"
          onAction={() => (window.location.href = '/seller/vehicles/new')}
        />
      )}
    </DashboardLayout>
  );
}
