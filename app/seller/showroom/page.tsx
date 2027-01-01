'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { ExternalLink, Eye, RefreshCw, Store } from 'lucide-react';

type Org = { id:string; name:string; slug:string; email?:string; phone?:string; address?:string; status?:string };
export default function SellerShowroomPage(){
 const {activeOrg}=useAuth();
 const [org,setOrg]=useState<Org|null>(null);
 const [name,setName]=useState(''); const [phone,setPhone]=useState(''); const [address,setAddress]=useState('');
 const [count,setCount]=useState(0); const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false); const [notice,setNotice]=useState('');
 const load=useCallback(async()=>{
  setLoading(true);setNotice('');
  try{
   const [orgRes,listRes]=await Promise.all([api.organizations.listMy(),activeOrg?api.listings.list({organizationId:activeOrg.id,limit:100}):Promise.resolve(null)]);
   const memberships=orgRes.data?.organizations||[];
   const selected=memberships.map((x:any)=>x.organization).find((x:Org)=>x.id===activeOrg?.id)||memberships[0]?.organization;
   if(selected){setOrg(selected);setName(selected.name||'');setPhone(selected.phone||'');setAddress(selected.address||'');}
   const listings=(listRes?.data as any)?.listings||[];
   setCount(listings.filter((x:any)=>x.listingStatus==='PUBLISHED'||x.listingStatus==='RESERVED').length);
  }catch(e:any){setNotice(e?.message||'Could not load dealership showroom details.');}
  finally{setLoading(false);}
 },[activeOrg?.id]);
 useEffect(()=>{void load()},[load]);
 async function save(){if(!org)return;setSaving(true);setNotice('');try{const r=await api.organizations.update(org.id,{name:name.trim(),phone:phone.trim(),address:address.trim()});const updated=r.data?.organization;if(updated){setOrg(updated);setName(updated.name||name);setPhone(updated.phone||phone);setAddress(updated.address||address);}setNotice('Dealership profile updated.');}catch(e:any){setNotice(e?.message||'Could not save showroom profile.');}finally{setSaving(false);}}
 return <DashboardLayout title="Seller Digital Showroom" subtitle="Your dealership identity and published AUTARI inventory" actions={<Button variant="outline" size="sm" onClick={()=>void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button>}>
 {loading?<Card><CardContent className="p-8 text-sm text-[var(--muted-foreground)]">Loading dealership details…</CardContent></Card>:!org?<Card><CardContent className="p-8 text-sm text-[var(--muted-foreground)]">No active dealership is selected. Join or create a seller organization before setting up a showroom.</CardContent></Card>:<>
 <Card className="border-[var(--border)] bg-[var(--card)]"><CardHeader><div className="flex items-center gap-3"><div className="rounded-xl bg-[var(--muted)] p-3"><Store className="h-6 w-6 text-[var(--accent)]"/></div><div><CardTitle>{org.name}</CardTitle><p className="mt-1 text-xs text-[var(--muted-foreground)]">Dealership showroom profile</p></div></div></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2">
 <div><label className="mb-1 block text-xs font-semibold">Dealership name</label><Input value={name} onChange={e=>setName(e.target.value)} maxLength={100}/></div>
 <div><label className="mb-1 block text-xs font-semibold">Business phone</label><Input value={phone} onChange={e=>setPhone(e.target.value)} maxLength={40}/></div>
 <div className="sm:col-span-2"><label className="mb-1 block text-xs font-semibold">Dealership location / address</label><Input value={address} onChange={e=>setAddress(e.target.value)} maxLength={240}/></div>
 <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-[var(--muted-foreground)]">Public showroom address: /dealers/{org.slug}</p><Button onClick={()=>void save()} disabled={saving||!name.trim()}>{saving?'Saving…':'Save showroom profile'}</Button></div>
 {notice&&<p role="status" className="sm:col-span-2 text-sm text-[var(--muted-foreground)]">{notice}</p>}
 </CardContent></Card>
 <div className="grid gap-4 sm:grid-cols-2"><Card className="border-[var(--border)] bg-[var(--card)]"><CardContent className="p-5"><p className="text-xs text-[var(--muted-foreground)]">Published inventory</p><p className="mt-2 text-3xl font-semibold">{count}</p><p className="mt-1 text-xs text-[var(--muted-foreground)]">Live and reserved listings associated with this dealership</p></CardContent></Card><Card className="border-[var(--border)] bg-[var(--card)]"><CardContent className="flex h-full flex-col justify-between gap-4 p-5"><div><p className="font-semibold">Manage your vehicles</p><p className="mt-1 text-xs text-[var(--muted-foreground)]">Update inventory and listing status through the existing seller workflow.</p></div><Link href="/seller/inventory"><Button variant="outline" className="w-full">Open inventory <Eye className="ml-2 h-4 w-4"/></Button></Link></CardContent></Card></div>
 <div className="flex justify-end"><Link href={`/dealers/${org.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-[var(--accent)]">Preview public showroom <ExternalLink className="h-4 w-4"/></Link></div>
 </>}
 </DashboardLayout>
}