import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Fuel, Gauge, Cog, CheckCircle } from 'lucide-react';

export interface VehicleListingItem {
  id: string; title: string; price: number | string; currency: string; status: string; publishedAt?: string;
  vehicle: { id: string; vin: string; make: string; model: string; year: number; mileage: number; mileageUnit: string; fuelType: string; transmission: string; category: string; bodyType?: string; exteriorColor: string; media?: { id: string; url: string; isPrimary: boolean }[]; inspectionReport?: { id: string; overallScore: number; recommendation: string; completedAt: string } };
  organization?: { id: string; name: string; isVerified: boolean };
}

export function VehicleCard({ listing }: { listing: VehicleListingItem }) {
  const { vehicle, organization } = listing;
  const primaryImage = vehicle.media?.find(m=>m.isPrimary)?.url || vehicle.media?.[0]?.url || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=85';
  const formattedPrice = new Intl.NumberFormat('en-NG',{style:'currency',currency:listing.currency||'NGN',maximumFractionDigits:0}).format(Number(listing.price));
  const hasInspection = Boolean(vehicle.inspectionReport);
  return <article className="group flex flex-col overflow-hidden border border-white/10 bg-[#151513] transition duration-500 hover:-translate-y-1 hover:border-[#b8935a]/50 hover:shadow-[0_24px_60px_rgba(0,0,0,.35)]">
    <div className="relative aspect-[16/10] overflow-hidden bg-[#222]"><Image src={primaryImage} alt={listing.title} fill sizes="(max-width:768px) 100vw,(max-width:1200px) 50vw,33vw" className="object-cover transition duration-300 group-hover:brightness-110" referrerPolicy="no-referrer"/><div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10"/><span className="absolute left-4 top-4 bg-[#b8935a] px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-[#111]">{vehicle.category.replace('_',' ')}</span>{hasInspection&&<span className="absolute bottom-4 left-4 flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-white"><ShieldCheck className="h-3.5 w-3.5 text-[#e3cc9c]"/>Inspected · {vehicle.inspectionReport?.overallScore||92}/100</span>}</div>
    <div className="flex flex-1 flex-col p-5"><div className="flex items-center justify-between gap-2"><p className="text-[9px] uppercase tracking-[.18em] text-[#b8935a]">{organization?.isVerified?'Verified seller':'AUTARI collection'}</p>{organization?.isVerified&&<CheckCircle className="h-3.5 w-3.5 text-[#b8935a]"/>}</div><h3 className="mt-2 font-serif text-xl text-[#f3ede3] group-hover:text-[#e3cc9c]">{vehicle.year} {vehicle.make} {vehicle.model}</h3><p className="mt-1 text-xs text-white/40">{listing.title}</p><div className="mt-5 grid grid-cols-3 gap-2 border-y border-white/10 py-3 text-[10px] text-white/50"><span className="flex items-center gap-1.5"><Gauge className="h-3.5 w-3.5 text-[#b8935a]"/>{vehicle.mileage?.toLocaleString()} {vehicle.mileageUnit||'km'}</span><span className="flex items-center gap-1.5"><Fuel className="h-3.5 w-3.5 text-[#b8935a]"/>{vehicle.fuelType}</span><span className="flex items-center gap-1.5"><Cog className="h-3.5 w-3.5 text-[#b8935a]"/>{vehicle.transmission}</span></div><div className="mt-auto flex items-end justify-between gap-3 pt-5"><div><span className="mb-1 block text-[9px] uppercase tracking-widest text-white/35">Asking price</span><strong className="font-serif text-xl text-[#e3cc9c]">{formattedPrice}</strong></div><Link href={`/vehicles/${listing.id}`} className="border border-[#b8935a]/60 px-4 py-3 text-[9px] font-bold uppercase tracking-widest text-[#e3cc9c] transition hover:bg-[#b8935a] hover:text-[#111]">View vehicle</Link></div></div>
  </article>;
}
