import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ShieldAlert, FileText, CheckCircle2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-400 text-xs">
      {/* Top Value Banner */}
      <div className="border-b border-slate-800 bg-slate-900/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Protected Escrow & Transactions</h4>
              <p className="text-slate-400 mt-0.5 leading-relaxed">
                Funds are held in secure escrow until physical inspection, verification, and formal delivery sign-off.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Certified Multi-Point Inspection</h4>
              <p className="text-slate-400 mt-0.5 leading-relaxed">
                Every listed vehicle undergoes certified inspector assessment before publishing and settlement.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Platform-Mediated Integrity</h4>
              <p className="text-slate-400 mt-0.5 leading-relaxed">
                Guaranteed intermediary process. Zero direct peer-to-peer risk, with full dispute arbitration.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-sm mb-4">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            AUTOTRUST PLATFORM
          </div>
          <p className="text-slate-400 leading-relaxed">
            The institutional vehicle commerce and transaction management operating system.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-emerald-400 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Intermediary Model Active
          </div>
        </div>

        <div>
          <h5 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px] mb-3">
            Vehicle Taxonomy
          </h5>
          <ul className="space-y-2">
            <li><Link href="/marketplace?category=PASSENGER_CAR" className="hover:text-white transition-colors">Passenger Cars & Sedans</Link></li>
            <li><Link href="/marketplace?category=SUV" className="hover:text-white transition-colors">SUVs & Crossovers</Link></li>
            <li><Link href="/marketplace?category=TRUCK" className="hover:text-white transition-colors">Heavy-Duty & Pickup Trucks</Link></li>
            <li><Link href="/marketplace?category=COMMERCIAL" className="hover:text-white transition-colors">Commercial & Fleet Vans</Link></li>
            <li><Link href="/marketplace?category=ELECTRIC_VEHICLE" className="hover:text-white transition-colors">Electric & Hybrid Vehicles</Link></li>
            <li><Link href="/marketplace?category=CONSTRUCTION" className="hover:text-white transition-colors">Construction & Specialized</Link></li>
          </ul>
        </div>

        <div>
          <h5 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px] mb-3">
            Operating System
          </h5>
          <ul className="space-y-2">
            <li><Link href="/about" className="hover:text-white transition-colors">How The Platform Works</Link></li>
            <li><Link href="/dealers" className="hover:text-white transition-colors">Certified Dealerships</Link></li>
            <li><Link href="/buyer/dashboard" className="hover:text-white transition-colors">Buyer Portal</Link></li>
            <li><Link href="/seller/dashboard" className="hover:text-white transition-colors">Dealer & Consignor Hub</Link></li>
            <li><Link href="/inspector/dashboard" className="hover:text-white transition-colors">Inspector Network</Link></li>
            <li><Link href="/admin/dashboard" className="hover:text-white transition-colors">Platform Compliance</Link></li>
          </ul>
        </div>

        <div>
          <h5 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px] mb-3">
            Trust & Governance
          </h5>
          <ul className="space-y-2">
            <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Transaction</Link></li>
            <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy & Data Security</Link></li>
            <li><Link href="/about#arbitration" className="hover:text-white transition-colors">Dispute Resolution Policy</Link></li>
            <li><Link href="/about#escrow" className="hover:text-white transition-colors">Escrow Protection Rules</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} AutoTrust Technologies Inc. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <span>Intermediary Regulated Commerce</span>
            <span>•</span>
            <span>PCI-DSS & SSL Compliant</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
