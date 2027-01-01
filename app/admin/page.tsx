'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import {
  Activity, ArrowUpRight, CarFront, ClipboardList, CreditCard,
  MessageSquareText, RefreshCw, ShieldCheck, Smartphone, Users,
} from 'lucide-react';

type AuditLog = {
  id: string;
  action?: string;
  resourceType?: string;
  resourceId?: string;
  createdAt?: string;
  actorUser?: { email?: string; globalRole?: string };
};

type PaymentAttempt = {
  id: string;
  status?: string;
  amount?: number | string;
  currency?: string;
  gatewayReference?: string;
  createdAt?: string;
};

const money = (value: unknown, currency = 'NGN') => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 'Amount unavailable';
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
};

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [payments, setPayments] = useState<PaymentAttempt[]>([]);
  const [logError, setLogError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setLogError('');
    setPaymentError('');
    const [auditResult, paymentResult] = await Promise.allSettled([
      api.admin.getAuditLogs({ page: 1, limit: 8 }),
      api.admin.payments.list({ status: 'ALL' }),
    ]);

    if (auditResult.status === 'fulfilled') {
      const data = auditResult.value.data as any;
      setLogs(Array.isArray(data) ? data : Array.isArray(data?.logs) ? data.logs : []);
    } else {
      setLogError('Audit activity is unavailable for your role or the service is temporarily unavailable.');
    }

    if (paymentResult.status === 'fulfilled') {
      const data = paymentResult.value.data as any;
      setPayments(Array.isArray(data?.attempts) ? data.attempts : []);
    } else {
      setPaymentError('Payment records are unavailable for your role or the service is temporarily unavailable.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  return (
    <DashboardLayout
      title="AUTARI Control Centre"
      subtitle="Platform operations, oversight and seller workflow monitoring"
      requiredRole={['SUPER_ADMIN', 'PLATFORM_ADMIN', 'OPERATIONS_STAFF', 'FINANCE_STAFF', 'SUPPORT_STAFF']}
      actions={<Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</Button>}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-[var(--border)] bg-[var(--card)]"><CardContent className="flex items-center gap-3 p-5"><div className="rounded-lg bg-[var(--muted)] p-3"><ShieldCheck className="h-5 w-5 text-[var(--accent)]" /></div><div><p className="text-xs text-[var(--muted-foreground)]">Signed in as</p><p className="font-semibold">{user?.globalRole?.replaceAll('_', ' ') || 'Platform staff'}</p></div></CardContent></Card>
        <Card className="border-[var(--border)] bg-[var(--card)]"><CardContent className="flex items-center gap-3 p-5"><div className="rounded-lg bg-[var(--muted)] p-3"><Activity className="h-5 w-5 text-[var(--accent)]" /></div><div><p className="text-xs text-[var(--muted-foreground)]">Recent audit events</p><p className="text-2xl font-semibold">{loading ? '—' : logs.length}</p></div></CardContent></Card>
        <Card className="border-[var(--border)] bg-[var(--card)]"><CardContent className="flex items-center gap-3 p-5"><div className="rounded-lg bg-[var(--muted)] p-3"><CreditCard className="h-5 w-5 text-[var(--accent)]" /></div><div><p className="text-xs text-[var(--muted-foreground)]">Payment attempts loaded</p><p className="text-2xl font-semibold">{loading ? '—' : payments.length}</p></div></CardContent></Card>
        <Card className="border-[var(--border)] bg-[var(--card)]"><CardContent className="flex items-center gap-3 p-5"><div className="rounded-lg bg-[var(--muted)] p-3"><CarFront className="h-5 w-5 text-[var(--accent)]" /></div><div><p className="text-xs text-[var(--muted-foreground)]">Listing workflow</p><p className="text-sm font-semibold">Seller approval flow</p></div></CardContent></Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-[var(--border)] bg-[var(--card)]">
          <CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>Recent platform activity</CardTitle><p className="mt-1 text-sm text-[var(--muted-foreground)]">Latest recorded administrative events</p></div><Link href="/admin/audit-logs" className="text-sm text-[var(--accent)]">Full audit log <ArrowUpRight className="ml-1 inline h-4 w-4" /></Link></CardHeader>
          <CardContent>
            {logError ? <p className="text-sm text-amber-600">{logError}</p> : logs.length ? <div className="divide-y divide-[var(--border)]">{logs.map((log) => <div key={log.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium">{log.action || 'Platform event'}</p><p className="text-xs text-[var(--muted-foreground)]">{log.resourceType || 'Resource'}{log.actorUser?.email ? ` · ${log.actorUser.email}` : ''}</p></div><span className="text-xs text-[var(--muted-foreground)]">{log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Date unavailable'}</span></div>)}</div> : <p className="py-8 text-center text-sm text-[var(--muted-foreground)]">{loading ? 'Loading audit activity…' : 'No audit events returned.'}</p>}
          </CardContent>
        </Card>

        <Card className="border-[var(--border)] bg-[var(--card)]">
          <CardHeader><CardTitle>WhatsApp seller imports</CardTitle><p className="mt-1 text-sm text-[var(--muted-foreground)]">Existing share-to-AUTARI workflow</p></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3"><div className="rounded-lg bg-[var(--muted)] p-3"><Smartphone className="h-5 w-5 text-[var(--accent)]" /></div><div><p className="font-medium">Share adverts from WhatsApp</p><p className="mt-1 text-sm text-[var(--muted-foreground)]">On supported Android browsers, sellers can share advert text and photos to the installed AUTARI PWA.</p></div></div>
            <div className="rounded-lg border border-[var(--border)] p-3 text-sm"><p className="font-medium">Current implementation boundary</p><p className="mt-1 text-[var(--muted-foreground)]">Incoming shares and drafts are stored in that device’s browser IndexedDB. They are not yet visible to admins or synchronized to the server.</p></div>
            <Link href="/seller/import"><Button className="w-full">Open Smart Import <MessageSquareText className="ml-2 h-4 w-4" /></Button></Link>
            <p className="text-xs text-[var(--muted-foreground)]">Nothing is published automatically. Sellers review the details and save a private draft first.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-[var(--border)] bg-[var(--card)]">
        <CardHeader><CardTitle>Recent payment attempts</CardTitle><p className="mt-1 text-sm text-[var(--muted-foreground)]">Read-only operational overview</p></CardHeader>
        <CardContent>
          {paymentError ? <p className="text-sm text-amber-600">{paymentError}</p> : payments.length ? <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-xs text-[var(--muted-foreground)]"><tr><th className="pb-3">Reference</th><th className="pb-3">Status</th><th className="pb-3">Amount</th><th className="pb-3">Created</th></tr></thead><tbody>{payments.slice(0, 8).map((p) => <tr key={p.id} className="border-t border-[var(--border)]"><td className="py-3 font-mono text-xs">{p.gatewayReference || p.id}</td><td className="py-3"><Badge variant={p.status === 'SUCCESS' ? 'success' : 'neutral'}>{p.status || 'UNKNOWN'}</Badge></td><td className="py-3">{money(p.amount, p.currency || 'NGN')}</td><td className="py-3 text-xs text-[var(--muted-foreground)]">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}</td></tr>)}</tbody></table></div> : <p className="py-8 text-center text-sm text-[var(--muted-foreground)]">{loading ? 'Loading payment records…' : 'No payment attempts returned.'}</p>}
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/audit-logs" className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--accent)]"><ClipboardList className="mb-3 h-5 w-5 text-[var(--accent)]" /><p className="font-semibold">Audit and accountability</p><p className="mt-1 text-sm text-[var(--muted-foreground)]">Review platform actions and operational history.</p></Link>
        <Link href="/admin/payments" className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--accent)]"><Users className="mb-3 h-5 w-5 text-[var(--accent)]" /><p className="font-semibold">Payment verification</p><p className="mt-1 text-sm text-[var(--muted-foreground)]">Open the existing administrative payment workflow.</p></Link>
      </div>
    </DashboardLayout>
  );
}
