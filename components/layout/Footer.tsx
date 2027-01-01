import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, CarFront } from 'lucide-react';

export function Footer() {
  return <footer className="border-t border-white/10 bg-[#070707]">
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
      <div><Link href="/" className="inline-flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center bg-[#c8a765] text-[#111]"><CarFront className="h-5 w-5"/></span><span className="font-serif text-xl tracking-[.14em] text-white">AUTARI</span></Link><p className="mt-5 max-w-xs text-xs leading-6 text-white/40">Africa’s luxury automotive marketplace. Discover remarkable vehicles and a more considered way to find your next drive.</p></div>
      <div><h3 className="mb-5 text-[10px] uppercase tracking-[.2em] text-[#c8a765]">Discover</h3><div className="flex flex-col gap-3 text-xs text-white/55"><Link href="/marketplace" className="hover:text-white">Vehicle collection</Link><Link href="/dealers" className="hover:text-white">Our dealers</Link><Link href="/about" className="hover:text-white">Our standard</Link></div></div>
      <div><h3 className="mb-5 text-[10px] uppercase tracking-[.2em] text-[#c8a765]">Your account</h3><div className="flex flex-col gap-3 text-xs text-white/55"><Link href="/auth/login" className="hover:text-white">Sign in</Link><Link href="/auth/register" className="hover:text-white">Create account</Link><Link href="/seller/dashboard" className="hover:text-white">Seller portal</Link></div></div>
      <div><h3 className="mb-5 text-[10px] uppercase tracking-[.2em] text-[#c8a765]">Information</h3><div className="flex flex-col gap-3 text-xs text-white/55"><Link href="/terms" className="hover:text-white">Terms of use</Link><Link href="/privacy" className="hover:text-white">Privacy policy</Link><Link href="/about" className="inline-flex items-center gap-2 hover:text-white">How AUTARI works <ArrowUpRight className="h-3 w-3"/></Link></div></div>
    </div>
    <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-[9px] uppercase tracking-[.15em] text-white/30 sm:flex-row sm:items-center sm:justify-between lg:px-8"><span>© {new Date().getFullYear()} AUTARI. All rights reserved.</span><span>Driven by distinction. Built for Africa.</span></div></div>
  </footer>;
}
