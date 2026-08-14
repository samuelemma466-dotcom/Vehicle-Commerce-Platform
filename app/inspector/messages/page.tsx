'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { IntermediaryChat } from '@/components/chat/IntermediaryChat';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck } from 'lucide-react';

export default function InspectorMessagesPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Diagnostic Dispatch & Staff Inquiries</h1>
            <p className="text-sm text-slate-500">
              Direct secure communications with platform technical staff, consignment managers, and diagnostic coordinators.
            </p>
          </div>
          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-300">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            Official Platform Technical Channel
          </Badge>
        </div>

        <div className="max-w-4xl">
          <IntermediaryChat
            conversationId="inspector-dispatch-channel"
            contextTitle="Technical Dispatch & Diagnostic Supervisor"
            channelType="SELLER_PLATFORM"
            referenceCode="DIAGNOSTIC-OPS-DESK"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
