'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { MessageSquare, ShieldCheck, ArrowRight, Lock } from 'lucide-react';

export default function BuyerMessagesPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadConversations = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.conversations.list();
      if (res.success && res.data?.conversations) {
        setConversations(res.data.conversations);
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load conversations', err);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      loadConversations();
    }
  }, [authLoading, loadConversations]);

  return (
    <DashboardLayout
      title="Platform Inquiries & Support"
      subtitle="Direct, moderated communication with AutoTrust vehicle and escrow specialists"
    >
      {/* Security Guidance */}
      <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 flex items-center gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
        <div>
          <span className="font-bold">Intermediary Security Channel:</span> All conversations are handled by platform staff. Private direct contact information is automatically redacted to prevent external transaction fraud.
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : conversations.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          {conversations.map((conv) => {
            const lastMsg = conv.messages?.[0];
            return (
              <Link
                key={conv.id}
                href={`/buyer/messages/${conv.id}`}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors block"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        {conv.listing?.vehicle
                          ? `${conv.listing.vehicle.year} ${conv.listing.vehicle.make} ${conv.listing.vehicle.model}`
                          : conv.listing?.title || `Inquiry #${conv.id.slice(0, 8)}`}
                      </h4>
                      <Badge variant="success" size="sm">
                        <Lock className="w-2.5 h-2.5 mr-1" />
                        Mediated
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                      {lastMsg?.body || 'No messages yet in this thread.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>{new Date(conv.updatedAt).toLocaleDateString()}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<MessageSquare className="w-10 h-10 text-slate-300" />}
          title="No inquiries active"
          description="When you inquire on a vehicle from the catalog, your dialogue with our platform team will appear here."
          actionLabel="Browse Catalog"
          onAction={() => (window.location.href = '/marketplace')}
        />
      )}
    </DashboardLayout>
  );
}
