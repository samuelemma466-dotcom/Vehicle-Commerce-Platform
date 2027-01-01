'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Menu, X, CarFront, ChevronDown, LayoutDashboard, LogOut, Search } from 'lucide-react';

export function Navbar() {
  const { user, isAuthenticated, logout, isAdmin, isSeller, isInspector } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const pathname = usePathname();
  const dashboard = isAdmin ? '/admin/dashboard' : isInspector ? '/inspector/dashboard' : isSeller ? '/seller/dashboard' : '/buyer/dashboard';
  const links = [{ href: '/marketplace', label: 'Find a car' }, { href: '/dealers', label: 'Dealers' }, { href: '/about', label: 'How it works' }];

  return <header className="autari-navbar">
    <div className="autari-navbar__inner">
      <Link href="/" className="autari-brand" aria-label="AUTARI home"><span className="autari-brand__icon"><CarFront size={23}/></span><span><strong>AUTARI</strong><small>YOUR NEXT DRIVE</small></span></Link>
      <nav className="autari-navbar__links" aria-label="Main navigation">{links.map(link => <Link key={link.href} href={link.href} className={pathname.startsWith(link.href) ? 'active' : ''}>{link.label}</Link>)}</nav>
      <div className="autari-navbar__actions">
        <Link href="/marketplace" className="autari-nav-search" aria-label="Search vehicles"><Search size={18}/></Link>
        {isAuthenticated && user ? <div className="autari-account"><button onClick={() => setUserDropdown(!userDropdown)} className="autari-account__trigger"><span>{user.fullName || 'Account'}</span><ChevronDown size={14}/></button>{userDropdown && <div className="autari-account__menu"><Link href={dashboard}><LayoutDashboard size={15}/> Dashboard</Link><button onClick={logout}><LogOut size={15}/> Sign out</button></div>}</div> : <><Link href="/auth/login" className="autari-signin">Sign in</Link><Link href="/auth/register" className="autari-join">Get started <span>↗</span></Link></>}
      </div>
      <button aria-label={mobileOpen ? 'Close menu' : 'Open menu'} onClick={() => setMobileOpen(!mobileOpen)} className="autari-mobile-toggle">{mobileOpen ? <X/> : <Menu/>}</button>
    </div>
    {mobileOpen && <div className="autari-mobile-menu"><nav>{links.map(link => <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>{link.label}</Link>)}</nav><div className="autari-mobile-menu__actions">{isAuthenticated ? <><Link href={dashboard}>Dashboard</Link><button onClick={logout}>Sign out</button></> : <><Link href="/auth/login">Sign in</Link><Link href="/auth/register">Get started</Link></>}</div></div>}
    <style jsx>{`
      .autari-navbar{position:sticky;top:0;z-index:50;background:#fff;border-bottom:1px solid #eceeeb;color:#202326}
      .autari-navbar__inner{height:78px;max-width:1304px;margin:auto;padding:0 32px;display:flex;align-items:center;justify-content:space-between;gap:32px}
      .autari-brand{display:flex;align-items:center;gap:10px;color:#202326;text-decoration:none;min-width:190px}
      .autari-brand__icon{width:39px;height:39px;border-radius:10px;background:#fff0ec;color:#e85b3f;display:grid;place-items:center}
      .autari-brand strong,.autari-brand small{display:block}.autari-brand strong{font-size:19px;letter-spacing:.045em;font-weight:850}.autari-brand small{font-size:8px;letter-spacing:.18em;color:#929797;margin-top:1px}
      .autari-navbar__links{display:flex;align-items:center;gap:35px}.autari-navbar__links a{font-size:12px;color:#62696c;text-decoration:none;transition:color .2s;position:relative}.autari-navbar__links a:hover,.autari-navbar__links a.active{color:#e85b3f}.autari-navbar__links a.active:after{content:'';position:absolute;left:0;right:0;bottom:-29px;height:2px;background:#e85b3f}
      .autari-navbar__actions{display:flex;align-items:center;gap:20px}.autari-nav-search{color:#606669;display:grid;place-items:center}.autari-signin{font-size:12px;color:#52595c;text-decoration:none}.autari-join{height:42px;padding:0 18px;border-radius:7px;background:#e85b3f;color:#fff;display:flex;align-items:center;gap:13px;font-size:11px;font-weight:700;text-decoration:none;transition:background .2s,transform .2s}.autari-join:hover{background:#d94d32;transform:translateY(-1px)}
      .autari-account{position:relative}.autari-account__trigger{display:flex;align-items:center;gap:8px;border:1px solid #e4e5e2;border-radius:7px;padding:10px 12px;background:#fff;font-size:12px;color:#333}.autari-account__menu{position:absolute;right:0;top:48px;width:180px;padding:7px;border:1px solid #e6e7e4;border-radius:9px;background:#fff;box-shadow:0 15px 35px #00000012}.autari-account__menu a,.autari-account__menu button{width:100%;display:flex;align-items:center;gap:9px;padding:11px;border-radius:5px;font-size:12px;color:#3d4244;text-decoration:none;background:transparent;border:0;text-align:left}.autari-account__menu a:hover,.autari-account__menu button:hover{background:#f5f5f2}
      .autari-mobile-toggle{display:none;border:0;background:transparent;color:#333;padding:8px}.autari-mobile-menu{display:none}
      @media(max-width:760px){.autari-navbar__inner{height:68px;padding:0 18px}.autari-brand{min-width:0}.autari-navbar__links,.autari-navbar__actions{display:none}.autari-mobile-toggle{display:block}.autari-mobile-menu{display:block;background:#fff;border-top:1px solid #eee;padding:10px 20px 20px}.autari-mobile-menu nav{display:grid}.autari-mobile-menu nav a{padding:14px 2px;border-bottom:1px solid #f0f0ed;color:#333;font-size:14px;text-decoration:none}.autari-mobile-menu__actions{display:flex;gap:12px;margin-top:16px}.autari-mobile-menu__actions a,.autari-mobile-menu__actions button{border:1px solid #e5e6e3;border-radius:6px;padding:11px 16px;color:#303436;background:#fff;font-size:12px;text-decoration:none}}
    `}</style>
  </header>;
}
