'use client';

import { useCallback, useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { api } from '@/lib/api-client';
import { RefreshCw, Search } from 'lucide-react';

type AuditLog = {
  id: string;
  action?: string;
  resourceType?: string;
  resourceId?: string;
  createdAt?: string;
  actorUser?: { email?: string; globalRole?: string };
};

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.admin.getAuditLogs({ page: 1, limit: 50, action: query });
      const data = result.data as any;
      setLogs(Array.isArray(data) ? data : Array.isArray(data?.logs) ? data.logs : []);
    } catch (err: any) {
      setError(err?.message || 'Could not load audit activity.');
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => { void load(); }, [load]);

  return (
    <DashboardLayout
      title="Audit and Accountability"
      subtitle="A read-only record of administrative and platform actions"
      requiredRole={['SUPER_ADMIN', 'PLATFORM_ADMIN', 'OPERATIONS_STAFF']}
      actions={<Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</Button>}
    >
      <Card className="border-[var(--border)] bg-[var(--card)]">
        <CardHeader><CardTitle>Platform audit events</CardTitle><p className="text-sm text-[var(--muted-foreground)]">Search by action name. Sensitive audit details are not exposed in this view.</p></CardHeader>
        <CardContent className="space-y-4">
          <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); setQuery(search.trim()); }}>
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter actions, e.g. LISTING_CREATED" />
            <Button type="submit" variant="secondary" aria-label="Search audit logs"><Search className="h-4 w-4" /></Button>
          </form>
          {error && <Alert variant="error">{error}</Alert>}
          {loading ? <p className="py-8 text-center text-sm text-[var(--muted-foreground)]">Loading audit events…</p> : logs.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="text-xs text-[var(--muted-foreground)]"><tr><th className="pb-3">Action</th><th className="pb-3">Resource</th><th className="pb-3">Actor</th><th className="pb-3">Time</th></tr></thead><tbody>{logs.map((log) => <tr key={log.id} className="border-t border-[var(--border)]"><td className="py-3 font-medium">{log.action || 'Platform event'}</td><td className="py-3">{log.resourceType || '—'}<span className="block max-w-40 truncate text-xs text-[var(--muted-foreground)]">{log.resourceId || ''}</span></td><td className="py-3">{log.actorUser?.email || 'System'}</td><td className="py-3 text-xs text-[var(--muted-foreground)]">{log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}</td></tr>)}</tbody></table></div> : <p className="py-8 text-center text-sm text-[var(--muted-foreground)]">No audit events match this filter.</p>}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
