'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileCheck,
  Download,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Car,
} from 'lucide-react';

export default function InspectorReportsPage() {
  const reports = [
    {
      id: 'rep-1',
      reference: 'CERT-90412-2023GT3',
      vehicle: '2023 Porsche 911 GT3 (VIN: WP0AC2A95PS281902)',
      score: '96 / 100',
      grade: 'Grade A (Pristine)',
      date: '2026-08-11',
      inspector: 'Marcus Vance (ASE Master #90412)',
      status: 'APPROVED_AND_PUBLISHED',
    },
    {
      id: 'rep-2',
      reference: 'CERT-90412-2024F150',
      vehicle: '2024 Ford F-150 Lightning Platinum (VIN: 1FT6W1EV8PW918234)',
      score: '94 / 100',
      grade: 'Grade A (Battery Health: 99%)',
      date: '2026-08-08',
      inspector: 'Marcus Vance (ASE Master #90412)',
      status: 'APPROVED_AND_PUBLISHED',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Certified Inspection Report Archive</h1>
            <p className="text-sm text-slate-500">
              Completed 150-point diagnostic reports with certified digital signatures and tamper-evident audit records.
            </p>
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
            <FileCheck className="w-3.5 h-3.5 mr-1" />
            Certified Diagnostic Archive
          </Badge>
        </div>

        {/* Reports Table */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-bold text-slate-900">
              Published Diagnostic Reports ({reports.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {reports.map((r) => (
                <div key={r.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">{r.reference}</span>
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                        {r.grade}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{r.vehicle}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                      <span>Inspection Score: <strong className="text-emerald-700">{r.score}</strong></span>
                      <span>•</span>
                      <span>Certified Inspector: {r.inspector}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" /> Certified on: {r.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center">
                    <Button variant="outline" size="sm" className="h-8 text-xs">
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                      Download Certificate PDF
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
