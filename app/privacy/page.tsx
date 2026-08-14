import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12 flex-1 space-y-6 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl font-extrabold text-slate-900">AutoTrust Privacy & KYC Data Protection Policy</h1>
        <p className="text-xs text-slate-500">Effective Date: August 2026</p>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">1. Collection of Identity & KYC Documents</h2>
          <p>
            To fulfill regulatory compliance, anti-money laundering (AML), and fraud prevention mandates, AutoTrust collects 
            government-issued identification, dealership licenses, and vehicle titles.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">2. Privacy of Counterparties</h2>
          <p>
            AutoTrust never distributes private personal contact data (personal phone numbers, private residence addresses, personal emails) 
            between buyers and sellers. All logistical routing and document signing are coordinated through platform endpoints.
          </p>
        </section>
      </div>
      <Footer />
    </div>
  );
}
