'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Menu, X, CarFront, ChevronDown, LayoutDashboard, LogOut } from 'lucide-react';

export function Navbar() {
  const { user, isAuthenticated, logout, isAdmin, isSeller, isInspector } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const pathname = usePathname();
  const dashboard = isAdmin ? '/admin/dashboard' : isInspector ? '/inspector/dashboard' : isSeller ? '/seller/dashboard' : '/buyer/dashboard';
  const links = [{href:'/marketplace',label:'Collection'},{href:'/about',label:'Our standard'},{href:'/dealers',label:'Dealers'}];

  return <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0e0d0c]/90 backdrop-blur-xl">
    <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
      <Link href="/" className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center border border-[#b8935a]/60 bg-[#b8935a] text-[#111]"><CarFront className="h-5 w-5"/></span>
        <span><span className="block font-serif text-xl tracking-[.13em] text-[#f3ede3]">AUTARI</span><span className="block text-[8px] uppercase tracking-[.24em] text-[#b8935a]">Africa’s luxury automotive marketplace</span></span>
      </Link>
      <nav className="hidden items-center gap-8 md:flex">{links.map(link=><Link key={link.href} href={link.href} className={`text-[10px] font-semibold uppercase tracking-[.18em] transition hover:text-[#e3cc9c] ${pathname.startsWith(link.href)?'text-[#e3cc9c]':'text-white/65'}`}>{link.label}</Link>)}</nav>
      <div className="hidden items-center gap-4 md:flex">
        {isAuthenticated && user ? <div className="relative"><button onClick={()=>setUserDropdown(!userDropdown)} className="flex items-center gap-2 border border-white/15 px-3 py-2 text-xs text-white/80 hover:border-[#b8935a]/50"><span className="max-w-24 truncate">{user.fullName || 'Account'}</span><ChevronDown className="h-3 w-3"/></button>{userDropdown&&<div className="absolute right-0 mt-2 w-48 border border-white/10 bg-[#1a1816] p-2 shadow-xl"><Link href={dashboard} className="flex items-center gap-2 px-3 py-3 text-xs text-white/75 hover:bg-white/5"><LayoutDashboard className="h-4 w-4"/>Dashboard</Link><button onClick={logout} className="flex w-full items-center gap-2 px-3 py-3 text-xs text-rose-300 hover:bg-white/5"><LogOut className="h-4 w-4"/>Sign out</button></div>}</div> : <><Link href="/auth/login" className="text-[10px] uppercase tracking-[.16em] text-white/65 hover:text-white">Sign in</Link><Link href="/auth/register"><Button className="h-10 rounded-none bg-[#b8935a] px-5 text-[10px] font-bold uppercase tracking-[.15em] text-[#111] hover:bg-[#e3cc9c]">Join AUTARI</Button></Link></>}
      </div>
      <button aria-label={mobileOpen?'Close menu':'Open menu'} onClick={()=>setMobileOpen(!mobileOpen)} className="p-2 text-white md:hidden">{mobileOpen?<X/>:<Menu/>}</button>
    </div>
    {mobileOpen&&<div className="border-t border-white/10 bg-[#11110f] px-5 py-5 md:hidden"><nav className="flex flex-col">{links.map(link=><Link key={link.href} href={link.href} onClick={()=>setMobileOpen(false)} className="border-b border-white/10 py-4 text-xs uppercase tracking-[.18em] text-white/70">{link.label}</Link>)}</nav><div className="mt-5 flex gap-3">{isAuthenticated?<><Link href={dashboard} className="flex-1"><Button className="w-full rounded-none bg-[#b8935a] text-[#111]">Dashboard</Button></Link><Button variant="outline" onClick={logout} className="rounded-none border-white/20 text-white">Sign out</Button></>:<><Link href="/auth/login" className="flex-1"><Button variant="outline" className="w-full rounded-none border-white/20 text-white">Sign in</Button></Link><Link href="/auth/register" className="flex-1"><Button className="w-full rounded-none bg-[#b8935a] text-[#111]">Join AUTARI</Button></Link></>}</div></div>}
  </header>;
}
