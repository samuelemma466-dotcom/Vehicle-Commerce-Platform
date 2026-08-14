'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api-client';
import { Building2, CheckCircle2, MapPin, Car, ShieldCheck, ArrowRight } from 'lucide-react';

export default function DealersPage() {
  const [dealers, setDealers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDealers() {
      try {
        const res = await api.organizations.list();
        if (res.success && res.data?.organizations) {
          setDealers(res.data.organizations);
        }
      } catch (err) {
        console.error('Failed to load dealerships', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDealers();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="border-b border-slate-200 bg-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="success" size="sm" className="mb-2">
            Institutional Network
          </Badge>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Verified Dealerships & Certified Consignors
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            All partner dealerships undergo strict business license, title solvency, and identity background vetting.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        ) : dealers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dealers.map((dealer) => (
              <Card key={dealer.id} className="hover:border-slate-300 transition-all flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <CardTitle className="text-base flex items-center gap-1.5">
                          {dealer.name}
                          {dealer.isVerified && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          )}
                        </CardTitle>
                        <span className="text-xs text-slate-500">{dealer.orgType || 'Commercial Dealership'}</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between pt-0 space-y-4">
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {dealer.description || 'Authorized partner dealership maintaining verified multi-point inspected fleet inventory.'}
                  </p>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Platform Vetted
                    </span>
                    <Link href={`/marketplace?organizationId=${dealer.id}`}>
                      <Button variant="outline" size="sm" className="text-xs">
                        View Inventory <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">Partner Dealerships Enrolling</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Dealership accounts are currently undergoing regulatory KYC onboarding.
            </p>
            <Link href="/marketplace">
              <Button size="sm">Explore Vehicle Inventory</Button>
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
