import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Car, Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 py-16 text-center selection:bg-emerald-500 selection:text-slate-950">
      <div className="relative mb-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg mx-auto">
          <Car className="h-10 w-10" />
        </div>
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2">
        404 — Record Not Found
      </span>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight max-w-lg mb-3">
        Vehicle Or Resource Unavailable
      </h1>

      <p className="text-sm text-slate-400 max-w-md mx-auto mb-8 leading-relaxed">
        The vehicle listing, verification record, or platform directory you requested could not be located or may have been transitioned.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Link href="/">
          <Button variant="outline" className="text-xs border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800">
            <Home className="w-4 h-4 mr-2" />
            Home Catalog
          </Button>
        </Link>
        <Link href="/marketplace">
          <Button className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-xs">
            <Search className="w-4 h-4 mr-2" />
            Explore Marketplace
          </Button>
        </Link>
      </div>

      <div className="mt-16 text-[11px] text-slate-400 border-t border-slate-800/80 pt-6">
        AutoTrust Vehicle Exchange &bull; Cryptographic Escrow & Inspected Fleet Platform
      </div>
    </div>
  );
}
