import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Fuel, Gauge, Cog, CheckCircle, Award } from 'lucide-react';

export interface VehicleListingItem {
  id: string;
  title: string;
  price: number | string;
  currency: string;
  status: string;
  publishedAt?: string;
  vehicle: {
    id: string;
    vin: string;
    make: string;
    model: string;
    year: number;
    mileage: number;
    mileageUnit: string;
    fuelType: string;
    transmission: string;
    category: string;
    bodyType?: string;
    exteriorColor: string;
    media?: { id: string; url: string; isPrimary: boolean }[];
    inspectionReport?: {
      id: string;
      overallScore: number;
      recommendation: string;
      completedAt: string;
    };
  };
  organization?: {
    id: string;
    name: string;
    isVerified: boolean;
  };
}

export function VehicleCard({ listing }: { listing: VehicleListingItem }) {
  const { vehicle, organization } = listing;
  const primaryImage =
    vehicle.media?.find((m) => m.isPrimary)?.url ||
    vehicle.media?.[0]?.url ||
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80';

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: listing.currency || 'USD',
    maximumFractionDigits: 0,
  }).format(Number(listing.price));

  const hasInspection = Boolean(vehicle.inspectionReport);

  return (
    <div className="group flex flex-col rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200">
      {/* Thumbnail & Badges */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        <Image
          src={primaryImage}
          alt={listing.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />

        {/* Category Pill */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
            {vehicle.category.replace('_', ' ')}
          </span>
          {hasInspection && (
            <span className="rounded-md bg-emerald-600/90 backdrop-blur-xs px-2 py-1 text-[11px] font-semibold text-white flex items-center gap-1 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5" />
              Score: {vehicle.inspectionReport?.overallScore || 92}/100
            </span>
          )}
        </div>

        {/* Dealer Verification tag if present */}
        {organization?.isVerified && (
          <div className="absolute bottom-3 left-3">
            <span className="rounded-md bg-white/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold text-slate-800 flex items-center gap-1 shadow-xs border border-slate-200">
              <CheckCircle className="w-3 h-3 text-emerald-600" />
              {organization.name}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </h3>
        </div>

        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
          {listing.title}
        </p>

        {/* Key Specs Grid */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 truncate">
            <Gauge className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {vehicle.mileage?.toLocaleString()} {vehicle.mileageUnit || 'km'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Fuel className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{vehicle.fuelType}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Cog className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{vehicle.transmission}</span>
          </div>
        </div>

        {/* Footer: Price & CTA */}
        <div className="mt-auto pt-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">
              Platform Price
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {formattedPrice}
            </span>
          </div>

          <Link href={`/vehicles/${listing.id}`}>
            <Button size="sm" variant="primary" className="font-semibold text-xs">
              View & Inspect
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
