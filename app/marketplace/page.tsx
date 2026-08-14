'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { VehicleCard, VehicleListingItem } from '@/components/vehicles/VehicleCard';
import { VehicleFilterSidebar, VehicleFilters } from '@/components/vehicles/VehicleFilterSidebar';
import { AnimatedLoadingSkeleton } from '@/components/ui/animated-loading-skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Select, Input } from '@/components/ui/input';
import { api } from '@/lib/api-client';
import { Search, Filter, SlidersHorizontal, Car } from 'lucide-react';

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';

  const [listings, setListings] = useState<VehicleListingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const [filters, setFilters] = useState<VehicleFilters>({
    category: initialCategory,
    search: initialSearch,
    make: '',
    fuelType: '',
    transmission: '',
    minPrice: '',
    maxPrice: '',
  });

  const [sortOption, setSortOption] = useState('newest');

  const fetchListings = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.listings.list({
        status: 'PUBLISHED',
        category: filters.category || undefined,
        search: filters.search || undefined,
        make: filters.make || undefined,
        fuelType: filters.fuelType || undefined,
        transmission: filters.transmission || undefined,
        minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
      });

      if (res.success && (res.data?.listings || Array.isArray(res.data))) {
        let items: VehicleListingItem[] = Array.isArray(res.data)
          ? (res.data as any)
          : (res.data?.listings || []);

        // Client-side sort if needed
        if (sortOption === 'price_asc') {
          items = [...items].sort((a, b) => Number(a.price) - Number(b.price));
        } else if (sortOption === 'price_desc') {
          items = [...items].sort((a, b) => Number(b.price) - Number(a.price));
        } else if (sortOption === 'year_desc') {
          items = [...items].sort((a, b) => b.vehicle.year - a.vehicle.year);
        }

        setListings(items);
        setTotalCount(res.pagination?.total || items.length);
      }
    } catch (err) {
      console.error('Failed to load marketplace listings', err);
    } finally {
      setIsLoading(false);
    }
  }, [filters, sortOption]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleResetFilters = () => {
    setFilters({
      category: '',
      search: '',
      make: '',
      fuelType: '',
      transmission: '',
      minPrice: '',
      maxPrice: '',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Header Banner */}
      <div className="border-b border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Verified Vehicle Catalog
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Browse certified cars, SUVs, heavy-duty trucks, commercial fleets, and specialty vehicles.
              </p>
            </div>

            {/* Quick Keyword Search */}
            <div className="w-full md:w-80">
              <Input
                placeholder="Search make, model, VIN..."
                leftIcon={<Search className="w-4 h-4" />}
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with Sidebar & Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block w-72 shrink-0 sticky top-24">
            <VehicleFilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
            />
          </div>

          {/* Results Area */}
          <div className="flex-1 w-full space-y-6">
            
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filters
                </button>
                <span className="text-xs font-semibold text-slate-700">
                  {isLoading ? 'Scanning catalog...' : `Showing ${listings.length} verified listings`}
                </span>
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">Sort by:</span>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  <option value="newest">Recently Published</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="year_desc">Model Year: Newest First</option>
                </select>
              </div>
            </div>

            {/* Vehicle Grid */}
            {isLoading ? (
              <AnimatedLoadingSkeleton
                count={6}
                columns={3}
                searchLabel="Scanning and indexing verified vehicle catalog..."
              />
            ) : listings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {listings.map((listing) => (
                  <VehicleCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Car className="w-10 h-10 text-slate-400" />}
                title="No vehicles match your criteria"
                description="Try broadening your filter criteria or search query to view available inventory."
                actionLabel="Reset All Filters"
                onAction={handleResetFilters}
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm bg-white h-full p-5 overflow-y-auto ml-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-sm">Filter Inventory</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="text-xs font-semibold text-slate-600 p-1"
              >
                Close ✕
              </button>
            </div>
            <VehicleFilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
            />
            <div className="mt-6">
              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setMobileFilterOpen(false)}
              >
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading marketplace...</div>}>
      <MarketplaceContent />
    </Suspense>
  );
}
