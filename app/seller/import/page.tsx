'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Select } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { ArrowLeft, ImagePlus, Sparkles, Trash2, Check, ClipboardPaste } from 'lucide-react';

type SharedItem = { id:string; title:string; text:string; url:string; photos:{name:string;type:string;blob:Blob}[]; receivedAt:number };
type Draft = { id:string; name:string; price:string; description:string; location:string; shipping:'AVAILABLE'|'NOT_AVAILABLE'; inspection:'AVAILABLE'|'NOT_AVAILABLE'; photos:{name:string;type:string;blob:Blob}[]; createdAt:number };
const DB='autari-smart-import', STORE='incoming-shares', DRAFTS='vehicle-drafts';
function openDb():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,2);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'id'});if(!r.result.objectStoreNames.contains(DRAFTS))r.result.createObjectStore(DRAFTS,{keyPath:'id'});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function readShares():Promise<SharedItem[]>{const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly');const r=tx.objectStore(STORE).getAll();r.onsuccess=()=>{db.close();resolve(r.result as SharedItem[])};r.onerror=()=>{db.close();reject(r.error)};});}
async function saveDraft(draft:Draft){const db=await openDb();return new Promise<void>((resolve,reject)=>{const tx=db.transaction(DRAFTS,'readwrite');tx.objectStore(DRAFTS).put(draft);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};});}

export default function SmartImportPage(){
 const params=useSearchParams();
 const [name,setName]=useState(''),[price,setPrice]=useState(''),[description,setDescription]=useState(''),[location,setLocation]=useState('');
 const [shipping,setShipping]=useState<'AVAILABLE'|'NOT_AVAILABLE'>('NOT_AVAILABLE');
 const [inspection,setInspection]=useState<'AVAILABLE'|'NOT_AVAILABLE'>('NOT_AVAILABLE');
 const [source,setSource]=useState(''),[photos,setPhotos]=useState<File[]>([]),[notice,setNotice]=useState(''),[saved,setSaved]=useState(false);
 const load=useCallback(async()=>{try{const all=await readShares();const item=all.filter(x=>x.photos?.length||x.text||x.title||x.url).sort((a,b)=>b.receivedAt-a.receivedAt)[0];if(!item){setNotice('No shared advert found. Paste the advert and add photos manually.');return;}const text=[item.title,item.text,item.url].filter(Boolean).join('\n');setSource(text);setDescription(text);setPhotos((item.photos||[]).map(p=>new File([p.blob],p.name||'vehicle-photo',{type:p.type||p.blob.type||'image/jpeg'})));setNotice(`Received ${item.photos?.length||0} photo(s). Complete and verify the four listing details.`);}catch{setNotice('Could not read shared content. Paste the advert and add photos manually.');}},[]);
 useEffect(()=>{if(params.get('shared')==='1')void load();if(params.get('shareError')==='1')setNotice('Share import failed. Please try again or add the content manually.');},[params,load]);
 const previews=useMemo(()=>photos.map(file=>({file,url:URL.createObjectURL(file)})),[photos]);
 useEffect(()=>()=>previews.forEach(p=>URL.revokeObjectURL(p.url)),[previews]);
 const addPhotos=(list:FileList|null)=>{if(list)setPhotos(old=>[...old,...Array.from(list).filter(f=>f.type.startsWith('image/'))].slice(0,20));};
 const save=async()=>{if(!name.trim()||!price.trim()||!description.trim()||!location.trim()){setNotice('Please complete vehicle name, final price, description and location.');return;}try{await saveDraft({id:`vehicle-draft-${Date.now()}`,name:name.trim(),price:price.trim(),description:description.trim(),location:location.trim(),shipping,inspection,photos:photos.map(f=>({name:f.name,type:f.type,blob:f})),createdAt:Date.now()});setSaved(true);setNotice('Private draft saved on this device. Nothing has been published and no payment has been collected.');}catch{setNotice('Draft could not be saved on this device.');}};
 return <DashboardLayout title="Smart Import" subtitle="A simple vehicle listing. You control the final asking price.">
  <div className="mx-auto max-w-5xl space-y-5">
   <Link href="/seller/dashboard" className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--accent)]"><ArrowLeft className="h-4 w-4"/> Back to dashboard</Link>
   {notice&&<Alert variant={saved?'success':'info'}>{notice}</Alert>}
   <Card className="border-[var(--border)] bg-[var(--card)]"><CardHeader><CardTitle className="flex items-center gap-2"><ClipboardPaste className="h-5 w-5 text-[var(--accent)]"/> WhatsApp advert</CardTitle><p className="text-sm text-[var(--muted-foreground)]">Share an advert from WhatsApp or paste its text here. Add the vehicle photos below.</p></CardHeader><CardContent className="space-y-3"><Textarea value={source} onChange={e=>{setSource(e.target.value);setDescription(e.target.value);setSaved(false)}} rows={5} placeholder="Paste WhatsApp advert text..."/><div className="flex flex-wrap gap-2"><Button type="button" variant="secondary" onClick={()=>{setDescription(source);setNotice('Advert text copied into description. Check it before saving.')}}><Sparkles className="mr-2 h-4 w-4"/> Use advert text</Button><label className="inline-flex cursor-pointer items-center justify-center border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:border-[var(--accent)]"><ImagePlus className="mr-2 h-4 w-4"/> Add photos<input className="sr-only" type="file" accept="image/*" multiple onChange={e=>addPhotos(e.target.files)}/></label></div></CardContent></Card>
   <Card className="border-[var(--border)] bg-[var(--card)]"><CardHeader><CardTitle>Vehicle listing details</CardTitle><p className="text-sm text-[var(--muted-foreground)]">Only the essentials. The price entered here is the final asking price; buyers cannot bargain through AUTARI.</p></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2">
    <Input label="Vehicle name" value={name} onChange={e=>{setName(e.target.value);setSaved(false)}} placeholder="e.g. 2021 Lexus RX 350"/>
    <Input label="Final price (₦)" type="number" min="0" value={price} onChange={e=>{setPrice(e.target.value);setSaved(false)}} placeholder="e.g. 45000000"/>
    <div className="sm:col-span-2"><Textarea label="Description" rows={4} value={description} onChange={e=>{setDescription(e.target.value);setSaved(false)}} placeholder="Describe the vehicle and its condition..."/></div>
    <Input label="Location" value={location} onChange={e=>{setLocation(e.target.value);setSaved(false)}} placeholder="e.g. Lekki, Lagos"/>
    <Select label="Shipping / delivery" value={shipping} onChange={e=>setShipping(e.target.value as 'AVAILABLE'|'NOT_AVAILABLE')} options={[{value:'NOT_AVAILABLE',label:'No shipping'},{value:'AVAILABLE',label:'Shipping available'}]}/>
    <Select label="Inspection" value={inspection} onChange={e=>setInspection(e.target.value as 'AVAILABLE'|'NOT_AVAILABLE')} options={[{value:'NOT_AVAILABLE',label:'No inspection'},{value:'AVAILABLE',label:'Inspection available'}]}/>
   </CardContent></Card>
   <Card className="border-[var(--border)] bg-[var(--card)]"><CardHeader><CardTitle>Vehicle photos ({photos.length}/20)</CardTitle><p className="text-sm text-[var(--muted-foreground)]">Select clear photos belonging to this vehicle.</p></CardHeader><CardContent>{previews.length?<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{previews.map(({file,url},i)=><div key={file.name+i} className="group relative aspect-[4/3] overflow-hidden border border-[var(--border)]"><img src={url} alt={`Vehicle photo ${i+1}`} className="h-full w-full object-cover"/><button type="button" onClick={()=>setPhotos(old=>old.filter((_,n)=>n!==i))} aria-label="Remove photo" className="absolute right-2 top-2 rounded-full bg-black/80 p-2 text-white"><Trash2 className="h-4 w-4"/></button></div>)}</div>:<div className="border border-dashed border-[var(--border)] p-10 text-center text-sm text-[var(--muted-foreground)]">No photos added yet.</div>}</CardContent></Card>
   <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5"><p className="max-w-xl text-xs text-[var(--muted-foreground)]">No buyer payments, bidding or automatic price reductions. This action saves a private draft only.</p><Button type="button" onClick={save}><Check className="mr-2 h-4 w-4"/> Save vehicle draft</Button></div>
  </div>
 </DashboardLayout>;
}
