'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Download,
  ShieldCheck,
  FileCheck,
  Lock,
  Clock,
} from 'lucide-react';

export default function BuyerDocumentsPage() {
  const documents = [
    {
      id: 'doc-1',
      title: 'Custody Escrow Receipt & Purchase Agreement',
      vehicle: '2023 Porsche 911 GT3 (VIN: WP0AC2A95PS281902)',
      type: 'LEGAL_AGREEMENT',
      date: '2026-08-11',
      status: 'EXECUTED_DIGITALLY',
      size: '2.4 MB PDF',
    },
    {
      id: 'doc-2',
      title: '150-Point Certified Multi-Point Diagnostic Dossier',
      vehicle: '2023 Porsche 911 GT3 (VIN: WP0AC2A95PS281902)',
      type: 'INSPECTION_CERTIFICATE',
      date: '2026-08-11',
      status: 'VERIFIED',
      size: '8.1 MB PDF',
    },
    {
      id: 'doc-3',
      title: 'Verified Title Transfer & Power of Attorney Authorization',
      vehicle: '2023 Porsche 911 GT3 (VIN: WP0AC2A95PS281902)',
      type: 'TITLE_TRANSFER',
      date: '2026-08-12',
      status: 'IN_ESCROW',
      size: '1.8 MB PDF',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Legal Documents & Title Vault</h1>
            <p className="text-sm text-slate-500">
              Access digital purchase contracts, title transfer affidavits, escrow receipts, and diagnostic inspection dossiers.
            </p>
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
            <Lock className="w-3.5 h-3.5 mr-1" />
            256-Bit Encrypted Document Storage
          </Badge>
        </div>

        {/* Documents Table */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-bold text-slate-900">
              Executed Transaction Records ({documents.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {documents.map((doc) => (
                <div key={doc.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-slate-100 text-slate-700 rounded mt-0.5">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{doc.title}</h3>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                          {doc.status.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Vehicle: <strong className="text-slate-700">{doc.vehicle}</strong> • Size: {doc.size}
                      </p>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" /> Timestamp: {doc.date}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center">
                    <Button variant="outline" size="sm" className="h-8 text-xs">
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                      Download Copy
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
