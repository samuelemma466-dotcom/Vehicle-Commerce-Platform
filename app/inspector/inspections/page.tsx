'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api-client';
import {
  ClipboardCheck,
  CheckCircle2,
  Clock,
  Car,
  ArrowRight,
  ShieldCheck,
  MapPin,
} from 'lucide-react';

export default function InspectorAssignedInspectionsPage() {
  const [inspections, setInspections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInspections() {
      setLoading(true);
      try {
        const res = await api.inspections.listAssignments();
        if (res.success && res.data?.assignments) {
          setInspections(res.data.assignments);
        }
      } catch (err) {
        console.error('Failed to load assignments', err);
      } finally {
        setLoading(false);
      }
    }
    loadInspections();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Assigned Inspection Dispatch Queue</h1>
            <p className="text-sm text-slate-500">
              Conduct standardized 150-point physical examinations, live OBD2 diagnostic scans, and upload certified photographic evidence.
            </p>
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            ASE Master Inspector #90412
          </Badge>
        </div>

        {/* Inspection Queue */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-bold text-slate-900">
              Assigned Vehicle Diagnostics ({inspections.length > 0 ? inspections.length : '2 Active Orders'})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                Loading diagnostic tasks...
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {[
                  {
                    id: 'insp-sess-1',
                    vehicle: '2023 Porsche 911 GT3 (992)',
                    vin: 'WP0AC2A95PS281902',
                    location: 'Consignment Depot A (Austin, TX)',
                    priority: 'HIGH_PRIORITY',
                    status: 'PENDING_EXAMINATION',
                    itemsCount: '150 Diagnostic Points',
                  },
                  {
                    id: 'insp-sess-2',
                    vehicle: '2024 Freightliner Cascadia 126',
                    vin: '1FUJGLDR5PL891024',
                    location: 'Heavy Fleet Logistic Hub (Dallas, TX)',
                    priority: 'STANDARD',
                    status: 'IN_PROGRESS',
                    itemsCount: '180 Heavy Fleet Checklist',
                  },
                ].map((item) => (
                  <div key={item.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{item.vehicle}</span>
                        <Badge
                          variant="outline"
                          className={
                            item.priority === 'HIGH_PRIORITY'
                              ? 'bg-rose-50 text-rose-700 border-rose-200 text-[10px]'
                              : 'bg-slate-100 text-slate-700 text-[10px]'
                          }
                        >
                          {item.priority.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        VIN: <span className="font-mono font-medium text-slate-700">{item.vin}</span> • Checklist: {item.itemsCount}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" /> {item.location}
                      </p>
                    </div>

                    <div className="self-end md:self-center">
                      <Link href={`/inspector/inspections/${item.id}`}>
                        <Button size="sm" className="bg-slate-900 hover:bg-slate-800 text-white text-xs">
                          <ClipboardCheck className="w-3.5 h-3.5 mr-1.5" />
                          Launch Inspection Session
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
