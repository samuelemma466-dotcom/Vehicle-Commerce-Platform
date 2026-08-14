import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12 flex-1 space-y-6 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl font-extrabold text-slate-900">AutoTrust Terms of Transaction & Custody</h1>
        <p className="text-xs text-slate-500">Effective Date: August 2026</p>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">1. Nature of the Intermediary Platform</h2>
          <p>
            AutoTrust operates as a managed intermediary vehicle commerce platform. All transactions, offers, communications, 
            and escrow custody are strictly regulated by platform rules. Direct off-platform communication or payments between 
            buyers and sellers without platform authorization void all warranty, inspection, and escrow protections.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">2. Escrow & Payment Settlement</h2>
          <p>
            Buyers agree that funds deposited for vehicle purchases are held in escrow. Payouts to sellers or consignors are 
            executed strictly after physical delivery sign-off and expiration of the dispute window.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">3. Inspection & Condition Warranty</h2>
          <p>
            Inspection reports reflect the condition of the vehicle at the timestamp of assessment. Any transit discrepancies 
            must be logged within 24 hours of delivery.
          </p>
        </section>
      </div>
      <Footer />
    </div>
  );
}
