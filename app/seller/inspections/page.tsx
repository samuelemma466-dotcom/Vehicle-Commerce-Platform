'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import {
  ClipboardCheck,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Plus,
  Car,
  FileText,
} from 'lucide-react';

export default function SellerInspectionsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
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
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      loadData();
    }
  }, [authLoading, loadData]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Vehicle Diagnostic & Inspection Tracking</h1>
            <p className="text-sm text-slate-500">
              Every vehicle consigned on the platform undergoes a mandatory 150-point diagnostic examination by ASE-certified master inspectors.
            </p>
          </div>
          <Link href="/seller/vehicles/new">
            <Button size="sm" className="bg-slate-900 hover:bg-slate-800 text-white text-xs">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Consign & Request Inspection
            </Button>
          </Link>
        </div>

        {/* Diagnostic Standards Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 bg-emerald-50/50 border-emerald-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 text-emerald-800 rounded">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">ASE Master Certified</h3>
                <p className="text-xs text-slate-500">Independent physical & OBD2 evaluation</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-slate-50 border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-200 text-slate-700 rounded">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">150-Point Standard</h3>
                <p className="text-xs text-slate-500">Powertrain, suspension, frame & brake checks</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-slate-50 border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 text-blue-800 rounded">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Digital Condition Dossier</h3>
                <p className="text-xs text-slate-500">Published to buyers upon approval</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Inspections Table */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-bold text-slate-900">
              Inventory Inspection Status
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                Loading inspection records...
              </div>
            ) : vehicles.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {vehicles.map((v) => (
                  <div key={v.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {v.year} {v.make} {v.model} {v.trim || ''}
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            v.inspectionReport
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]'
                              : 'bg-amber-50 text-amber-700 border-amber-200 text-[10px]'
                          }
                        >
                          {v.inspectionReport ? 'INSPECTION PASSED' : 'INSPECTION PENDING'}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        VIN: <span className="font-mono font-medium text-slate-700">{v.vin}</span> • Mileage:{' '}
                        {v.mileage?.toLocaleString()} {v.mileageUnit || 'MILES'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center">
                      {v.inspectionReport ? (
                        <Button variant="outline" size="sm" className="h-8 text-xs text-emerald-800 border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          View Diagnostic Dossier
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" className="h-8 text-xs text-slate-700">
                          <Clock className="w-3.5 h-3.5 mr-1 text-amber-600" />
                          Track Dispatch Status
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                No consigned vehicles yet. Submit your first vehicle to schedule a certified inspection.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
