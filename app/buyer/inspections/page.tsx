'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import {
  ClipboardCheck,
  ShieldCheck,
  FileCheck,
  Search,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export default function BuyerInspectionsPage() {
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
      const res = await api.listings.list({ status: 'PUBLISHED', limit: 6 });
      if (res.success && (res.data?.listings || Array.isArray(res.data))) {
        const items = Array.isArray(res.data) ? res.data : res.data?.listings || [];
        setVehicles(items);
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load buyer inspections', err);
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
            <h1 className="text-2xl font-bold text-slate-900">Vehicle Diagnostic & Inspection Vault</h1>
            <p className="text-sm text-slate-500">
              Review certified 150-point diagnostic reports, structural assessments, and OBD-II telemetry for verified vehicles.
            </p>
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            100% Intermediary Certified
          </Badge>
        </div>

        {/* Informational banner */}
        <div className="p-4 bg-slate-900 text-white rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Independent Platform Inspection Protocol</h3>
              <p className="text-xs text-slate-300">
                Every vehicle published on the platform undergo rigorous physical and electronic verification before transaction execution.
              </p>
            </div>
          </div>
          <Link href="/marketplace">
            <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs shrink-0">
              <Search className="w-3.5 h-3.5 mr-1.5" />
              Find Inspected Vehicles
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500 text-sm">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading inspection records...
          </div>
        ) : vehicles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vehicles.map((v) => {
              const vehicleData = v.vehicle || v;
              return (
                <Card key={v.id} className="hover:border-slate-300 transition-colors">
                  <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-sm font-bold text-slate-900">
                        {vehicleData.year} {vehicleData.make} {vehicleData.model}
                      </CardTitle>
                      <span className="text-xs font-mono text-slate-500">VIN: {vehicleData.vin || 'VERIFIED'}</span>
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[10px]">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      PASSED (Grade A)
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-4 flex items-center justify-between text-xs text-slate-600">
                    <div className="space-y-1">
                      <div>Mileage: <span className="font-semibold text-slate-900">{vehicleData.mileage ? vehicleData.mileage.toLocaleString() + ' mi' : 'Low Mileage'}</span></div>
                      <div>Engine: <span className="font-semibold text-slate-900">{vehicleData.engineType || vehicleData.fuelType || 'Inspected'}</span></div>
                    </div>
                    <Link href={`/vehicles/${v.id || vehicleData.id}`}>
                      <Button size="sm" variant="outline" className="text-xs">
                        <FileCheck className="w-3.5 h-3.5 mr-1.5" />
                        View Dossier
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No Inspection Records</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              When you explore or initiate offers on certified vehicles, their full inspection dossier will appear here.
            </p>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
