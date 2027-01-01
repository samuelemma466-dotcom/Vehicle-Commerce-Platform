'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { VehicleCard, VehicleListingItem } from '@/components/vehicles/VehicleCard';
import { AnimatedLoadingSkeleton } from '@/components/ui/animated-loading-skeleton';
import { api } from '@/lib/api-client';
import { ArrowRight, Search, SlidersHorizontal, ShieldCheck, MapPin, CarFront, ChevronDown, MoveUpRight } from 'lucide-react';

const categories = [
  { id: 'PASSENGER_CAR', label: 'Cars', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=85' },
  { id: 'SUV', label: 'SUVs', image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=85' },
  { id: 'TRUCK', label: 'Pickups', image: 'https://images.unsplash.com/photo-1551830820-330a71b99659?auto=format&fit=crop&w=900&q=85' },
  { id: 'ELECTRIC_VEHICLE', label: 'Electric', image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=900&q=85' },
];

export default function HomePage() {
  const [featuredListings, setFeaturedListings] = useState<VehicleListingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [brand, setBrand] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      try {
        const res = await api.listings.list({ status: 'PUBLISHED', limit: 6 });
        if (active && res.success && (res.data?.listings || Array.isArray(res.data))) {
          setFeaturedListings(Array.isArray(res.data) ? res.data as any : res.data?.listings || []);
        }
      } catch (error) {
        console.error('Failed to load featured vehicles', error);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadFeatured();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const nodes = document.querySelectorAll('.autari-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [isLoading]);

  const searchHref = `/marketplace?${new URLSearchParams({ search: searchQuery, brand, location, price }).toString()}`;

  return (
    <main className="autari-site min-h-screen">
      <Navbar />
      <section className="autari-home-hero">
        <div className="autari-home-hero__media" aria-hidden="true">
          <video autoPlay muted loop playsInline preload="metadata" poster="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2200&q=90">
            <source src="https://videos.pexels.com/video-files/3065047/3065047-hd_1920_1080_25fps.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="autari-home-hero__overlay" />
        <div className="autari-home-hero__content">
          <span className="autari-kicker autari-kicker--light"><span /> YOUR NEXT DRIVE STARTS HERE</span>
          <h1>Find a car.<br /><em>Find your way.</em></h1>
          <p>Explore cars from trusted sellers, compare your options and get closer to the keys.</p>
          <div className="autari-hero-actions">
            <Link href="/marketplace" className="autari-button autari-button--accent">Explore vehicles <ArrowRight size={17}/></Link>
            <Link href="/about" className="autari-text-link autari-text-link--light">How AUTARI works <MoveUpRight size={15}/></Link>
          </div>
        </div>
        <div className="autari-hero-caption"><span>01 / THE AUTARI EXPERIENCE</span><span>BUILT AROUND THE WAY YOU BUY</span></div>
      </section>

      <section className="autari-search-wrap" aria-label="Find a vehicle">
        <form className="autari-search" onSubmit={(event) => { event.preventDefault(); window.location.href = searchHref; }}>
          <div className="autari-search__heading"><span className="autari-search__icon"><Search size={20}/></span><div><strong>Find your next car</strong><small>Search the AUTARI marketplace</small></div></div>
          <label className="autari-field"><span>Make or model</span><input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="e.g. Toyota Camry" /></label>
          <label className="autari-field"><span>Brand</span><select value={brand} onChange={(e) => setBrand(e.target.value)}><option value="">All brands</option><option>Toyota</option><option>Lexus</option><option>Mercedes-Benz</option><option>BMW</option><option>Honda</option><option>Hyundai</option></select><ChevronDown size={15}/></label>
          <label className="autari-field"><span>Location</span><input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Any location" /></label>
          <label className="autari-field"><span>Budget</span><select value={price} onChange={(e) => setPrice(e.target.value)}><option value="">Any budget</option><option>Under ₦10m</option><option>₦10m – ₦30m</option><option>₦30m – ₦60m</option><option>₦60m+</option></select><ChevronDown size={15}/></label>
          <button className="autari-button autari-button--dark" type="submit"><Search size={17}/> Search cars</button>
        </form>
      </section>

      <section className="autari-section autari-section--categories">
        <div className="autari-section-heading autari-reveal"><div><span className="autari-kicker">BROWSE YOUR WAY</span><h2>What are you <em>looking for?</em></h2></div><Link href="/marketplace" className="autari-text-link">All vehicles <ArrowRight size={16}/></Link></div>
        <div className="autari-category-grid">
          {categories.map((category, index) => <Link key={category.id} href={`/marketplace?category=${category.id}`} className="autari-category autari-reveal" style={{ transitionDelay: `${index * 70}ms` }}><img src={category.image} alt="" loading="lazy"/><span className="autari-category__shade"/><span className="autari-category__name">{category.label}<ArrowRight size={17}/></span></Link>)}
        </div>
      </section>

      <section className="autari-section autari-section--inventory">
        <div className="autari-section-heading autari-reveal"><div><span className="autari-kicker">HANDPICKED FROM THE MARKETPLACE</span><h2>Cars worth a <em>closer look.</em></h2><p>Explore available vehicles and find the one that feels right.</p></div><Link href="/marketplace" className="autari-button autari-button--outline">View all vehicles <ArrowRight size={16}/></Link></div>
        {isLoading ? <AnimatedLoadingSkeleton count={3} columns={3} showSearchIndicator={false}/> : featuredListings.length ? <div className="autari-vehicle-grid">{featuredListings.map((listing) => <div className="autari-vehicle-card-wrap" key={listing.id}><VehicleCard listing={listing}/></div>)}</div> : <div className="autari-empty"><CarFront size={30}/><h3>Your next great find is waiting.</h3><p>Browse the marketplace to see vehicles currently available.</p><Link href="/marketplace" className="autari-button autari-button--dark">Browse vehicles <ArrowRight size={16}/></Link></div>}
      </section>

      <section className="autari-trust">
        <div className="autari-trust__inner autari-reveal"><div><span className="autari-kicker autari-kicker--light">BUY WITH MORE CLARITY</span><h2>A better way to<br/><em>get behind the wheel.</em></h2><p>Useful vehicle information, seller details and a straightforward way to make an enquiry. Everything you need to take the next step with confidence.</p><Link href="/about" className="autari-button autari-button--white">Discover AUTARI <ArrowRight size={16}/></Link></div><div className="autari-trust__points"><div><ShieldCheck/><span><strong>Clear vehicle details</strong><small>Know what you are exploring before you enquire.</small></span></div><div><MapPin/><span><strong>Find vehicles by location</strong><small>Discover listings from sellers around you.</small></span></div><div><SlidersHorizontal/><span><strong>Compare your options</strong><small>Take time to find the right vehicle for you.</small></span></div></div></div>
      </section>
      <Footer />
    </main>
  );
}
