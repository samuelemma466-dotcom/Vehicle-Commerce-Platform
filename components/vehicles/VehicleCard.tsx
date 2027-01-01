import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ShareVehicleButton } from '@/components/vehicles/ShareVehicleButton';
import { ShieldCheck, Fuel, Gauge, Cog, CheckCircle } from 'lucide-react';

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
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=85';

  const formattedPrice = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: listing.currency || 'NGN',
    maximumFractionDigits: 0,
  }).format(Number(listing.price));

  const hasInspection = Boolean(vehicle.inspectionReport);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#151515] text-white shadow-[0_14px_40px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-[#c6a15b]/50 hover:shadow-[0_20px_55px_rgba(0,0,0,0.28)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#222]">
        <Image
          src={primaryImage}
          alt={listing.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">
            {vehicle.category.replace('_', ' ')}
          </span>
          {hasInspection && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#c6a15b] px-3 py-1 text-[10px] font-bold text-[#15120c]">
              <ShieldCheck className="h-3 w-3" />
              Inspected
            </span>
          )}
        </div>
        <div className="absolute right-3 top-3">
          <ShareVehicleButton
            compact
            listingId={listing.id}
            title={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            price={formattedPrice}
            description={listing.title}
          />
        </div>
        {organization?.isVerified && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur">
            <CheckCircle className="h-3 w-3 text-[#d7b56d]" />
            {organization.name}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold tracking-tight text-white transition-colors group-hover:text-[#d7b56d]">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </h3>
            <p className="mt-1 line-clamp-1 text-xs text-white/45">{listing.title}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 border-y border-white/10 py-3 text-[11px] text-white/60">
          <div className="flex min-w-0 items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 shrink-0 text-[#c6a15b]" />
            <span className="truncate">{vehicle.mileage?.toLocaleString()} {vehicle.mileageUnit || 'km'}</span>
          </div>
          <div className="flex min-w-0 items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 shrink-0 text-[#c6a15b]" />
            <span className="truncate">{vehicle.fuelType}</span>
          </div>
          <div className="flex min-w-0 items-center gap-1.5">
            <Cog className="h-3.5 w-3.5 shrink-0 text-[#c6a15b]" />
            <span className="truncate">{vehicle.transmission}</span>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="min-w-0">
            <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-white/40">Asking price</span>
            <span className="mt-1 block truncate text-lg font-bold tracking-tight text-[#e3c47e]">{formattedPrice}</span>
          </div>
          <Link href={`/vehicles/${listing.id}`}>
            <Button size="sm" variant="primary" className="whitespace-nowrap bg-[#c6a15b] font-semibold text-[#17130b] hover:bg-[#dfbf78]">
              View vehicle
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
