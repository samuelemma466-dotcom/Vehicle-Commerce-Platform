'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { IntermediaryChat } from '@/components/chat/IntermediaryChat';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface Props {
  params: Promise<{ id: string }>;
}

export default function BuyerConversationDetailPage({ params }: Props) {
  const resolvedParams = use(params);
  const conversationId = resolvedParams.id;

  return (
    <DashboardLayout
      title="Platform Dialogue"
      subtitle="Moderated inquiry channel with AutoTrust staff"
      actions={
        <Link href="/buyer/messages">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Inquiries
          </Button>
        </Link>
      }
    >
      <div className="max-w-4xl mx-auto">
        <IntermediaryChat
          conversationId={conversationId}
          channelType="BUYER_PLATFORM"
        />
      </div>
    </DashboardLayout>
  );
}
