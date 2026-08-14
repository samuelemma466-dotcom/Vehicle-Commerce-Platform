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
  Wrench,
  CheckCircle2,
  Clock,
  Car,
  ArrowRight,
  ShieldCheck,
  ClipboardCheck,
} from 'lucide-react';

export default function InspectorDashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [inspections, setInspections] = useState<any[]>([]);
  const [vehiclesQueue, setVehiclesQueue] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [inspRes, vehRes] = await Promise.all([
        api.inspections.list(),
        api.vehicles.list({ status: 'UNDER_INSPECTION' }),
      ]);

      if (inspRes.success && inspRes.data?.reports) {
        setInspections(inspRes.data.reports);
      }

      if (vehRes.success && vehRes.data?.vehicles) {
        setVehiclesQueue(vehRes.data.vehicles);
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load inspector data', err);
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

  const completedCount = inspections.filter((i) => i.inspectionStatus === 'COMPLETED').length;
  const pendingCount = vehiclesQueue.length;

  return (
    <DashboardLayout
      title="Inspector Workbench"
      subtitle="Perform certified multi-point vehicle assessments, record telemetry, and submit ratings"
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Inspection Queue"
          value={isLoading ? '...' : pendingCount}
          subtext="Vehicles awaiting physical check"
          icon={<Clock className="w-4 h-4 text-amber-600" />}
        />
        <StatCard
          title="Completed Reports"
          value={isLoading ? '...' : completedCount}
          subtext="Certified dossiers generated"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        />
        <StatCard
          title="Certified Protocol"
          value="150+ Point"
          subtext="OBD-II & structural standards"
          icon={<ShieldCheck className="w-4 h-4 text-blue-600" />}
        />
      </div>

      {/* Main Section */}
      <div className="mt-8 space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Vehicles Pending Certified Inspection</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">Assigned automotive consignments</p>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : vehiclesQueue.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {vehiclesQueue.map((v) => (
                  <div key={v.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                        <Car className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {v.year} {v.make} {v.model} {v.trim || ''}
                        </h4>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono">VIN: {v.vin}</span>
                          <span>•</span>
                          <span>{v.category.replace('_', ' ')}</span>
                          <span>•</span>
                          <span>{v.mileage?.toLocaleString()} {v.mileageUnit || 'km'}</span>
                        </div>
                      </div>
                    </div>

                    <Link href={`/inspector/inspections/${v.id}`}>
                      <Button variant="primary" size="sm" className="font-semibold">
                        <ClipboardCheck className="w-4 h-4 mr-1.5" />
                        Launch Inspection Checklist
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-xs">
                <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                All assigned vehicles have been inspected! Queue is currently clear.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
