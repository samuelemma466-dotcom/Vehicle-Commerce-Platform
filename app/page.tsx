'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { VehicleCard, VehicleListingItem } from '@/components/vehicles/VehicleCard';
import { AnimatedLoadingSkeleton } from '@/components/ui/animated-loading-skeleton';
import { api } from '@/lib/api-client';
import { ArrowRight, Search, ShieldCheck, Sparkles, CarFront, Gauge, BadgeCheck, ChevronDown } from 'lucide-react';

export default function HomePage() {
  const [featuredListings, setFeaturedListings] = useState<VehicleListingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [brand, setBrand] = useState('All marques');
  const [category, setCategory] = useState('All body styles');
  const [price, setPrice] = useState('Any budget');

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
    { id: 'PASSENGER_CAR', title: 'Saloon & Coupe', note: 'Executive and performance' },
    { id: 'SUV', title: 'SUV & 4×4', note: 'Luxury and utility' },
    { id: 'TRUCK', title: 'Pickups & Trucks', note: 'Built for the journey' },
    { id: 'ELECTRIC_VEHICLE', title: 'Electric & Hybrid', note: 'The next generation' },
  ];

  const searchHref = `/marketplace?search=${encodeURIComponent(searchQuery)}&category=${encodeURIComponent(category === 'All body styles' ? '' : category)}&brand=${encodeURIComponent(brand === 'All marques' ? '' : brand)}&price=${encodeURIComponent(price === 'Any budget' ? '' : price)}`;

  return (
    <main className="min-h-screen bg-[#0e0d0c] text-[#f3ede3]">
      <Navbar />
      <section className="autari-hero relative isolate min-h-[720px] overflow-hidden border-b border-white/10">
        <div className="autari-hero-image absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,5,5,.94)_0%,rgba(5,5,5,.72)_48%,rgba(5,5,5,.28)_100%),linear-gradient(0deg,#0e0d0c_0%,transparent_35%)]" />
        <div className="mx-auto grid min-h-[720px] max-w-7xl items-center gap-12 px-5 pb-20 pt-28 lg:grid-cols-[1.05fr_.85fr] lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 border border-[#b8935a]/40 bg-black/35 px-4 py-2 text-[10px] font-semibold uppercase tracking-[.28em] text-[#e3cc9c] backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e3cc9c]" /> Africa’s curated automotive marketplace
            </div>
            <p className="mb-3 font-serif text-sm uppercase tracking-[.42em] text-[#e3cc9c]">AUTARI</p>
            <h1 className="max-w-3xl font-serif text-5xl font-medium leading-[1.04] tracking-[-.035em] sm:text-6xl lg:text-[5.2rem]">
              The art of finding <span className="italic text-[#e3cc9c]">your drive.</span>
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              A considered collection of exceptional automobiles, trusted dealers and remarkable finds from across Africa.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/marketplace"><Button className="h-12 rounded-none bg-[#b8935a] px-7 text-xs font-bold uppercase tracking-[.14em] text-[#111] hover:bg-[#e3cc9c]">Explore the collection <ArrowRight className="ml-3 h-4 w-4" /></Button></Link>
              <Link href="/about"><Button variant="outline" className="h-12 rounded-none border-white/30 bg-white/5 px-7 text-xs uppercase tracking-[.14em] text-white hover:bg-white/10">Our standard</Button></Link>
            </div>
            <div className="mt-14 grid max-w-lg grid-cols-3 gap-5 border-t border-white/15 pt-6">
              <div><strong className="block font-serif text-3xl text-[#e3cc9c]">Curated</strong><span className="mt-1 block text-[10px] uppercase tracking-widest text-white/45">Quality first</span></div>
              <div><strong className="block font-serif text-3xl text-[#e3cc9c]">Verified</strong><span className="mt-1 block text-[10px] uppercase tracking-widest text-white/45">Trusted listings</span></div>
              <div><strong className="block font-serif text-3xl text-[#e3cc9c]">Africa</strong><span className="mt-1 block text-[10px] uppercase tracking-widest text-white/45">Made for here</span></div>
            </div>
          </div>

          <div className="autari-search-panel border border-white/15 bg-[#1a1816]/85 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="mb-7 flex items-center gap-4 border-b border-white/10 pb-6">
              <div className="flex h-12 w-12 items-center justify-center bg-[#b8935a] text-[#111]"><Search className="h-5 w-5" /></div>
              <div><p className="font-serif text-2xl">Find your next car</p><p className="mt-1 text-xs text-white/45">Search the AUTARI collection</p></div>
            </div>
            <label className="mb-2 block text-[10px] uppercase tracking-[.2em] text-white/50">Make or model</label>
            <div className="mb-5 flex items-center border border-white/10 bg-white/[.04] px-4">
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="e.g. Mercedes-Benz, Porsche..." className="h-12 w-full bg-transparent text-sm text-white focus-visible:ring-2 focus-visible:ring-[#b8935a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1816] placeholder:text-white/30" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="mb-2 block text-[10px] uppercase tracking-[.2em] text-white/50">Brand</label><div className="relative"><select value={brand} onChange={e=>setBrand(e.target.value)} className="h-12 w-full appearance-none border border-white/10 bg-[#242421] px-4 pr-9 text-xs text-white focus-visible:ring-2 focus-visible:ring-[#b8935a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1816]"><option>All marques</option><option>Mercedes-Benz</option><option>BMW</option><option>Porsche</option><option>Land Rover</option><option>Lexus</option></select><ChevronDown className="pointer-events-none absolute right-3 top-4 h-4 w-4 text-white/40"/></div></div>
              <div><label className="mb-2 block text-[10px] uppercase tracking-[.2em] text-white/50">Body style</label><div className="relative"><select value={category} onChange={e=>setCategory(e.target.value)} className="h-12 w-full appearance-none border border-white/10 bg-[#242421] px-4 pr-9 text-xs text-white focus-visible:ring-2 focus-visible:ring-[#b8935a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1816]"><option>All body styles</option><option value="PASSENGER_CAR">Saloon & Coupe</option><option value="SUV">SUV & 4×4</option><option value="TRUCK">Pickup & Truck</option><option value="ELECTRIC_VEHICLE">Electric & Hybrid</option></select><ChevronDown className="pointer-events-none absolute right-3 top-4 h-4 w-4 text-white/40"/></div></div>
            </div>
            <div className="mt-4"><label className="mb-2 block text-[10px] uppercase tracking-[.2em] text-white/50">Price range</label><div className="relative"><select value={price} onChange={e=>setPrice(e.target.value)} className="h-12 w-full appearance-none border border-white/10 bg-[#242421] px-4 pr-9 text-xs text-white focus-visible:ring-2 focus-visible:ring-[#b8935a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1816]"><option>Any budget</option><option>Under ₦20m</option><option>₦20m – ₦50m</option><option>₦50m – ₦100m</option><option>₦100m+</option></select><ChevronDown className="pointer-events-none absolute right-3 top-4 h-4 w-4 text-white/40"/></div></div>
            <Link href={searchHref} className="mt-6 flex h-12 items-center justify-center gap-3 bg-[#b8935a] text-xs font-bold uppercase tracking-[.15em] text-[#111] transition hover:bg-[#e3cc9c]">Search vehicles <ArrowRight className="h-4 w-4"/></Link>
            <div className="mt-6"><p className="mb-3 text-[10px] uppercase tracking-[.18em] text-white/35">Popular searches</p><div className="flex flex-wrap gap-2">{['Porsche 911','Mercedes-AMG','BMW M Series','Range Rover'].map(item=><Link key={item} href={`/marketplace?search=${encodeURIComponent(item)}`} className="border border-white/10 px-3 py-2 text-[10px] text-white/60 transition hover:border-[#b8935a]/60 hover:text-[#e3cc9c]">{item}</Link>)}</div></div>
          </div>
        </div>
        <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[9px] uppercase tracking-[.25em] text-white/40 md:flex"><span className="h-px w-10 bg-white/20"/>Scroll to discover<span className="h-px w-10 bg-white/20"/></div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div><p className="mb-3 text-[10px] uppercase tracking-[.3em] text-[#b8935a]">The collection</p><h2 className="font-serif text-4xl sm:text-5xl">Exceptional by <span className="italic text-[#b8935a]">nature.</span></h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/45">Discover remarkable vehicles selected for their character, condition and distinction.</p></div>
          <Link href="/marketplace" className="mb-1 inline-flex items-center gap-3 border-b border-[#b8935a]/50 pb-2 text-[10px] font-semibold uppercase tracking-[.18em] text-[#e3cc9c]">View all inventory <ArrowRight className="h-4 w-4"/></Link>
        </div>
        {isLoading ? <AnimatedLoadingSkeleton count={3} columns={3} showSearchIndicator={false}/> : featuredListings.length ? <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{featuredListings.map(listing=><VehicleCard key={listing.id} listing={listing}/>)}</div> : <div className="border border-white/10 bg-white/[.025] px-8 py-16 text-center"><CarFront className="mx-auto mb-4 h-9 w-9 text-[#b8935a]"/><h3 className="font-serif text-2xl">The next great find awaits.</h3><p className="mt-2 text-sm text-white/45">Our collection is being carefully prepared. Explore the marketplace for current listings.</p><Link href="/marketplace" className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#e3cc9c]">Browse marketplace <ArrowRight className="h-4 w-4"/></Link></div>}
      </section>

      <section className="border-y border-white/10 bg-[#11110f] py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-10 text-center"><p className="mb-3 text-[10px] uppercase tracking-[.3em] text-[#b8935a]">Explore by character</p><h2 className="font-serif text-4xl">Find your <span className="italic text-[#b8935a]">kind of drive.</span></h2></div>
          <div className="grid grid-cols-2 gap-px border border-white/10 bg-white/10 md:grid-cols-4">{categories.map((item,index)=><Link key={item.id} href={`/marketplace?category=${item.id}`} className="group bg-[#11110f] p-6 transition hover:bg-[#1b1a16] sm:p-8"><span className="mb-8 block font-serif text-3xl text-[#b8935a]/50">0{index+1}</span><h3 className="font-serif text-xl group-hover:text-[#e3cc9c]">{item.title}</h3><p className="mt-2 text-[10px] uppercase tracking-wider text-white/35">{item.note}</p><ArrowRight className="mt-8 h-4 w-4 text-[#b8935a] transition group-hover:translate-x-2"/></Link>)}</div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8">
        <div><p className="mb-3 text-[10px] uppercase tracking-[.3em] text-[#b8935a]">The AUTARI standard</p><h2 className="font-serif text-4xl leading-tight sm:text-5xl">Confidence is the <span className="italic text-[#b8935a]">finest luxury.</span></h2><p className="mt-5 max-w-lg text-sm leading-7 text-white/50">A premium experience should come with peace of mind. Our platform brings together vehicle information, seller details and a clear process to help buyers make considered decisions.</p><Link href="/about" className="mt-8 inline-flex items-center gap-3 border-b border-[#b8935a]/50 pb-2 text-[10px] uppercase tracking-[.2em] text-[#e3cc9c]">Discover our approach <ArrowRight className="h-4 w-4"/></Link></div>
        <div className="grid gap-4 sm:grid-cols-2"><div className="border border-white/10 bg-white/[.025] p-7"><ShieldCheck className="mb-7 h-7 w-7 text-[#b8935a]"/><h3 className="font-serif text-xl">Trust-led listings</h3><p className="mt-3 text-xs leading-6 text-white/45">Clear vehicle details and a structured listing experience.</p></div><div className="border border-white/10 bg-white/[.025] p-7"><BadgeCheck className="mb-7 h-7 w-7 text-[#b8935a]"/><h3 className="font-serif text-xl">Seller transparency</h3><p className="mt-3 text-xs leading-6 text-white/45">Useful seller and vehicle information to support confident enquiries.</p></div><div className="border border-white/10 bg-white/[.025] p-7 sm:col-span-2"><Gauge className="mb-7 h-7 w-7 text-[#b8935a]"/><h3 className="font-serif text-xl">A more considered way to shop</h3><p className="mt-3 max-w-xl text-xs leading-6 text-white/45">From discovery to enquiry, AUTARI is designed to make the search for your next vehicle feel effortless, informed and distinctly premium.</p></div></div>
      </section>
      <Footer />
    </main>
  );
}
