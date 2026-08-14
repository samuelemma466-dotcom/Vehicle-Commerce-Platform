import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, ShieldAlert, Lock, CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="border-b border-slate-200 bg-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <Badge variant="success" size="md">
            The Trust Operating System
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            How AutoTrust Protects Every Vehicle Transaction
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            We operate as the authoritative intermediary between sellers, dealerships, inspectors, and buyers, 
            eliminating wire fraud, hidden defects, and title disputes.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 flex-1 text-slate-700 text-sm leading-relaxed">
        
        {/* Core Principles */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">1. The Intermediary Mandate (No Direct P2P Contact)</h2>
          <p>
            In traditional vehicle classifieds and online markets, buyers and sellers negotiate privately. This structure 
            is inherently susceptible to advance fee scams, counterfeit cashier&apos;s checks, undisclosed mechanical damage, 
            and physical security vulnerabilities.
          </p>
          <p>
            AutoTrust acts as the legally binding commercial intermediary. All communication, offer exchanges, counter-proposals, 
            and title verifications flow directly through the platform. Our automated moderation engine actively blocks private 
            contact information to preserve transaction integrity and warranty guarantees.
          </p>
        </section>

        {/* Multi-Point Certified Inspections */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">2. Certified Multi-Point Vehicle Inspections</h2>
          <p>
            Before any vehicle listing is published or approved for delivery, an authorized inspector performs an exhaustive 
            mechanical and structural assessment. Inspectors document:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-600">
            <li>OBD-II live ECU diagnostic scans for cleared trouble codes</li>
            <li>Frame and chassis structural integrity measurements</li>
            <li>Paint depth analysis for concealed accident repairs</li>
            <li>Engine compression, transmission shifting, and brake pad life</li>
            <li>Title validity, lien-free verification, and VIN odometer consistency</li>
          </ul>
        </section>

        {/* Escrow Custody */}
        <section id="escrow" className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">3. Double-Entry Escrow Protection</h2>
          <p>
            Buyer payments are deposited into a secure double-entry escrow ledger. Funds are locked under platform custody 
            and are only disbursed to the seller after the buyer has physically inspected and accepted the delivered vehicle.
          </p>
        </section>

        {/* Dispute Resolution */}
        <section id="arbitration" className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">4. Institutional Arbitration</h2>
          <p>
            If a delivered vehicle does not match the certified inspection dossier or suffers transit damage, 
            the buyer can initiate a formal dispute. Platform compliance officers review photographic evidence, telemetry logs, 
            and bills of lading to issue authoritative decisions including full escrow refunds or repair compensations.
          </p>
        </section>

        <div className="pt-6 border-t border-slate-200 text-center">
          <Link href="/marketplace" className="inline-flex items-center gap-2 font-bold text-emerald-700 hover:text-emerald-800">
            Browse Verified Inventory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
