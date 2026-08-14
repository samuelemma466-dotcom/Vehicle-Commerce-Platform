'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { VehicleCard, VehicleListingItem } from '@/components/vehicles/VehicleCard';
import { AnimatedLoadingSkeleton } from '@/components/ui/animated-loading-skeleton';
import { api } from '@/lib/api-client';
import {
  ShieldCheck,
  ShieldAlert,
  Car,
  Truck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Search,
  Wrench,
  FileText,
  BadgePercent,
  Sparkles,
  Building2,
} from 'lucide-react';

export default function HomePage() {
  const [featuredListings, setFeaturedListings] = useState<VehicleListingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await api.listings.list({ status: 'PUBLISHED', limit: 6 });
        if (res.success && (res.data?.listings || Array.isArray(res.data))) {
          setFeaturedListings(Array.isArray(res.data) ? (res.data as any) : (res.data?.listings || []));
        }
      } catch (err) {
        console.error('Failed to load listings', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadFeatured();
  }, []);

  const categories = [
    { id: 'PASSENGER_CAR', name: 'Sedans & Coupes', icon: Car, count: '140+ Available' },
    { id: 'SUV', name: 'SUVs & Crossovers', icon: Car, count: '95+ Available' },
    { id: 'TRUCK', name: 'Trucks & Pickups', icon: Truck, count: '60+ Available' },
    { id: 'COMMERCIAL', name: 'Commercial & Vans', icon: Truck, count: '45+ Available' },
    { id: 'ELECTRIC_VEHICLE', name: 'Electric & Hybrid', icon: Sparkles, count: '30+ Available' },
    { id: 'CONSTRUCTION', name: 'Specialty / Heavy', icon: Wrench, count: '20+ Available' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-slate-950 text-white overflow-hidden border-b border-slate-800">
        {/* Subtle geometric grid background */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                Regulated Intermediary Commerce
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Institutional Trust in <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
                  Vehicle Transactions.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                AutoTrust is the managed vehicle transaction platform. Every vehicle is professionally inspected, 
                every negotiation is mediated, and all payments are secured in escrow until verified physical delivery.
              </p>

              {/* Instant Search Bar */}
              <div className="pt-2">
                <div className="flex flex-col sm:flex-row gap-2 max-w-xl bg-slate-900/90 p-2 rounded-2xl border border-slate-800 shadow-xl backdrop-blur-sm">
                  <div className="flex-1 flex items-center gap-2.5 px-3">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search make, model, VIN, or vehicle type..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                    />
                  </div>
                  <Link href={`/marketplace?search=${encodeURIComponent(searchQuery)}`}>
                    <Button variant="success" size="md" className="w-full sm:w-auto font-semibold">
                      Explore Inventory
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Guarantee highlights */}
              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>100% Escrow Protection</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Certified Inspection Reports</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Zero Direct Buyer-Seller Risk</span>
                </div>
              </div>
            </div>

            {/* Right Live Platform Trust Matrix */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    The AutoTrust Triad
                  </span>
                  <Badge variant="success" size="sm">
                    Active Intermediary
                  </Badge>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/60">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400 font-bold">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Seller Submits & Consigns</h4>
                      <p className="text-slate-400 text-[11px]">Listing verified by platform staff & independent inspectors.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-slate-950 font-bold">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold text-emerald-300">AutoTrust Moderates & Escrows</h4>
                      <p className="text-slate-300 text-[11px]">Negotiates offers, secures payments, verifies documents.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/60">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/20 text-purple-400 font-bold">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Buyer Accepts & Receives</h4>
                      <p className="text-slate-400 text-[11px]">Delivery confirmed and final inspection completed before payout release.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link href="/about">
                    <Button variant="outline" size="sm" className="w-full text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white text-xs">
                      Learn About The Security Protocol <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Category Taxonomies Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Supported Vehicle Taxonomies</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Explore certified inventory across all vehicle classes</p>
          </div>
          <Link href="/marketplace" className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.id}
                href={`/marketplace?category=${cat.id}`}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-500 hover:shadow-xs transition-all text-center group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-700 group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors mb-2">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">{cat.name}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{cat.count}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Verified Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Featured & Inspected Vehicles</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Directly vetted with comprehensive inspection dossiers</p>
          </div>
          <Link href="/marketplace">
            <Button variant="outline" size="sm">
              Open Full Catalog
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <AnimatedLoadingSkeleton
            count={3}
            columns={3}
            showSearchIndicator={false}
          />
        ) : featuredListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredListings.map((listing) => (
              <VehicleCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
            <Car className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">Vehicle Inventory Ready</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-6">
              Certified vehicle listings are currently being processed through our inspection & moderation queue.
            </p>
            <Link href="/marketplace">
              <Button size="sm">Browse Complete Catalog</Button>
            </Link>
          </div>
        )}
      </section>

      {/* Platform Intermediary Value Section */}
      <section className="bg-slate-900 text-white py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <Badge variant="success" size="sm" className="mb-2">Zero Fraud Architecture</Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Why AutoTrust Never Allows Direct Buyer-Seller Contact
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Traditional marketplaces expose users to off-platform wire fraud, undisclosed mechanical defects, 
              and identity theft. AutoTrust eliminates these risks by acting as the legally binding intermediary.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-6 space-y-3">
              <div className="p-3 rounded-lg bg-emerald-500/20 text-emerald-400 w-fit">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Full Escrow Protection</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your money is never sent directly to a seller. Funds are held in a double-entry audited escrow account 
                until you inspect and accept the vehicle upon delivery.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-6 space-y-3">
              <div className="p-3 rounded-lg bg-blue-500/20 text-blue-400 w-fit">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Independent Inspection</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Certified inspectors evaluate engine diagnostics, frame integrity, paint thickness, and road tests 
                using our dynamic digital checklist before any sale is finalized.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-6 space-y-3">
              <div className="p-3 rounded-lg bg-purple-500/20 text-purple-400 w-fit">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Arbitration & Title Guarantee</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Our operations team verifies title liens, ownership provenance, bills of sale, and coordinates carrier 
                logistics with end-to-end milestone tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
