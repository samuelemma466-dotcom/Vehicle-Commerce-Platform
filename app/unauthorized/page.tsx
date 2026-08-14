'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ArrowLeft, Home, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="max-w-md w-full border-slate-200 shadow-sm text-center p-6">
        <CardContent className="pt-4 space-y-4">
          <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900">Access Restricted</h1>
            <p className="text-xs text-slate-500 mt-1">
              Your current account role ({user?.globalRole || 'ANONYMOUS'}) does not possess cryptographic authorization to access this administrative or operational resource.
            </p>
          </div>

          <div className="bg-slate-50 p-3 rounded border border-slate-100 text-left text-xs space-y-1">
            <p className="font-bold text-slate-700">Role-Based Access Control (RBAC):</p>
            <p className="text-slate-500">
              Only verified platform staff and authorized dealership managers may inspect internal custody and ledger pipelines.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/" className="w-full sm:w-auto">
              <Button variant="outline" size="sm" className="w-full text-xs">
                <Home className="w-3.5 h-3.5 mr-1.5" /> Return Home
              </Button>
            </Link>
            <Link href="/auth/login" className="w-full sm:w-auto">
              <Button size="sm" className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs">
                <LogIn className="w-3.5 h-3.5 mr-1.5" /> Switch Account
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
