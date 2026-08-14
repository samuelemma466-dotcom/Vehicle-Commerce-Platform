'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log exception for audit diagnostics
    console.error('Application Error Captured:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 py-16 text-center selection:bg-emerald-500 selection:text-slate-950">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-lg mx-auto mb-6">
        <AlertTriangle className="h-10 w-10" />
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-rose-400 mb-2">
        Execution Exception
      </span>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight max-w-lg mb-3">
        Unexpected Operational Interruption
      </h1>

      <p className="text-sm text-slate-400 max-w-md mx-auto mb-8 leading-relaxed">
        The system encountered an unhandled exception while executing this request. Platform state and audit logs remain secured.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Button
          onClick={() => reset()}
          className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry Request
        </Button>
        <Link href="/">
          <Button className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-xs">
            <Home className="w-4 h-4 mr-2" />
            Return to Safety
          </Button>
        </Link>
      </div>

      <div className="mt-16 text-[11px] text-slate-400 border-t border-slate-800/80 pt-6">
        AutoTrust Vehicle Exchange &bull; Intermediary Escrow Security
      </div>
    </div>
  );
}
