'use client';

import { useEffect,useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { VehicleCard,VehicleListingItem } from '@/components/vehicles/VehicleCard';
import { api } from '@/lib/api-client';
import { MapPin,Phone,Store } from 'lucide-react';

type Dealer={id:string;name:string;slug:string;phone?:string;address?:string;logoUrl?:string;isVerified?:boolean;status?:string};
export default function DealerShowroomPage(){
 const params=useParams<{slug:string}>();const [dealer,setDealer]=useState<Dealer|null>(null);const [listings,setListings]=useState<VehicleListingItem[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 useEffect(()=>{let active=true;(async()=>{try{const orgRes=await api.organizations.list();const orgs=orgRes.data?.organizations||[];const found=orgs.find((o:Dealer)=>o.slug===params.slug);if(!found){throw new Error('This dealership showroom could not be found.');}const listRes=await api.listings.list({organizationId:found.id,limit:100});const items=(listRes.data as any)?.listings||[];if(active){setDealer(found);setListings(items.filter((x:any)=>x.listingStatus==='PUBLISHED'||x.listingStatus==='RESERVED'));}}catch(e:any){if(active)setError(e?.message||'Unable to load this showroom.');}finally{if(active)setLoading(false);}})();return()=>{active=false}},[params.slug]);
 return <div className="min-h-screen bg-[#0e0d0c] text-[#f3ede3]"><Navbar/><main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
 {loading?<p className="text-sm text-white/50">Loading dealership showroom…</p>:error?<div className="py-20 text-center"><h1 className="font-serif text-3xl">Showroom unavailable</h1><p className="mt-3 text-sm text-white/50">{error}</p><Link href="/marketplace" className="mt-6 inline-block text-sm text-[#e3cc9c]">Browse AUTARI vehicles</Link></div>:dealer&&<>
 <section className="border-b border-white/10 pb-10"><p className="text-[10px] uppercase tracking-[.25em] text-[#b8935a]">AUTARI · Dealer showroom</p><div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="font-serif text-4xl sm:text-5xl">{dealer.name}</h1><div className="mt-4 flex flex-wrap gap-4 text-xs text-white/50">{dealer.address&&<span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#b8935a]"/>{dealer.address}</span>}{dealer.phone&&<a href={`tel:${dealer.phone}`} className="flex items-center gap-2"><Phone className="h-4 w-4 text-[#b8935a]"/>{dealer.phone}</a>}</div></div><div className="flex items-center gap-2 text-xs text-[#e3cc9c]"><Store className="h-4 w-4"/>{dealer.isVerified?'Verified dealership':'AUTARI dealership'}</div></div></section>
 <section className="pt-10"><div className="mb-6 flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-[.2em] text-[#b8935a]">Available inventory</p><h2 className="mt-2 font-serif text-3xl">Vehicles from this dealer</h2></div><span className="text-xs text-white/40">{listings.length} listings</span></div>{listings.length?<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{listings.map(item=><VehicleCard key={item.id} listing={item}/>)}</div>:<div className="border border-white/10 p-10 text-center text-sm text-white/50">This dealership has no published vehicles right now.</div>}</section>
 </>}
 </main><Footer/></div>
}