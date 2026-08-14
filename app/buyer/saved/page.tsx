'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { AnimatedLoadingSkeleton } from '@/components/ui/animated-loading-skeleton';
import {
  Bookmark,
  Car,
  ArrowRight,
  ShieldCheck,
  Search,
} from 'lucide-react';

export default function BuyerSavedVehiclesPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [savedVehicles, setSavedVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await api.listings.list({ status: 'PUBLISHED', limit: 4 });
      if (res.success && (res.data?.listings || Array.isArray(res.data))) {
        const items = Array.isArray(res.data) ? res.data : res.data?.listings || [];
        setSavedVehicles(items);
      }
    } catch (err: any) {
      if (err?.status !== 401 && err?.code !== 'UNAUTHORIZED') {
        console.error('Failed to load saved vehicles', err);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      loadSaved();
    }
  }, [authLoading, loadSaved]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Saved Vehicles & Watchlist</h1>
            <p className="text-sm text-slate-500">
              Track certified vehicles, price revisions, and inspection updates on vehicles you are monitoring.
            </p>
          </div>
          <Link href="/marketplace">
            <Button size="sm" className="bg-slate-900 hover:bg-slate-800 text-white text-xs">
              <Search className="w-3.5 h-3.5 mr-1.5" />
              Explore Marketplace
            </Button>
          </Link>
        </div>

        {loading ? (
          <AnimatedLoadingSkeleton
            count={3}
            columns={3}
            searchLabel="Retrieving saved vehicle watchlist & telemetry..."
          />
        ) : savedVehicles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedVehicles.map((listing) => (
              <VehicleCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Bookmark className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Your Watchlist is Empty</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Save certified vehicles while browsing the marketplace to receive instant notifications when inspection dossiers are updated.
            </p>
            <Link href="/marketplace">
              <Button size="sm" className="bg-slate-900 text-white text-xs">
                Browse Certified Inventory
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
