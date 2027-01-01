'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Car,
  FileCheck,
  Tag,
  ArrowLeftRight,
  CreditCard,
  Truck,
  MessageSquare,
  AlertCircle,
  FileText,
  Bookmark,
  Shield,
  Building2,
  Settings,
  Activity,
  LogOut,
  ChevronRight,
  ShieldAlert,
  ClipboardCheck,
  PlusCircle,
  UserCheck,
  BadgeCheck,
} from 'lucide-react';

export interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export interface UserProfileSidebarProps {
  onClose?: () => void;
  className?: string;
  collapsed?: boolean;
}

export function UserProfileSidebar({ onClose, className }: UserProfileSidebarProps) {
  const pathname = usePathname();
  const { user, isAdmin, isSeller, isInspector, logout, activeOrg } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  // Determine current portal mode from pathname or user role
  const isBuyerRoute = pathname.startsWith('/buyer');
  const isSellerRoute = pathname.startsWith('/seller');
  const isInspectorRoute = pathname.startsWith('/inspector');
  const isAdminRoute = pathname.startsWith('/admin');

  // Buyer navigation groups
  const buyerGroups: NavGroup[] = [
    {
      label: 'Main',
      items: [
        { name: 'Dashboard Overview', href: '/buyer/dashboard', icon: LayoutDashboard },
        { name: 'Browse Marketplace', href: '/marketplace', icon: Car },
        { name: 'Saved Watchlist', href: '/buyer/saved', icon: Bookmark },
      ],
    },
    {
      label: 'Transactions & Chat',
      items: [
        { name: 'Platform Inquiries', href: '/buyer/messages', icon: MessageSquare },
        { name: 'Offers & Negotiations', href: '/buyer/offers', icon: Tag },
        { name: 'Escrow Transactions', href: '/buyer/transactions', icon: ArrowLeftRight },
        { name: 'Vehicle Deliveries', href: '/buyer/vehicles', icon: Truck },
      ],
    },
    {
      label: 'Account & Trust',
      items: [
        { name: 'Document Vault', href: '/buyer/documents', icon: FileText },
        { name: 'Profile & KYC', href: '/buyer/profile', icon: Shield },
      ],
    },
  ];

  // Seller navigation groups
  const sellerGroups: NavGroup[] = [
    {
      label: 'Inventory Management',
      items: [
        { name: 'Dealer Dashboard', href: '/seller/dashboard', icon: LayoutDashboard },
        { name: 'Digital Showroom', href: '/seller/showroom', icon: Building2 },
        { name: 'Vehicle Inventory', href: '/seller/inventory', icon: Car },
        { name: 'Add New Vehicle', href: '/seller/inventory/new', icon: PlusCircle },
      ],
    },
    {
      label: 'Operations & Deals',
      items: [
        { name: 'Inspection Requests', href: '/seller/inspections', icon: ClipboardCheck },
        { name: 'Buyer Offers', href: '/seller/offers', icon: ArrowLeftRight },
        { name: 'Managed Transactions', href: '/seller/transactions', icon: CreditCard },
        { name: 'Platform Communications', href: '/seller/messages', icon: MessageSquare },
      ],
    },
    {
      label: 'Finance & Dealership',
      items: [
        { name: 'Settlements & Payouts', href: '/seller/settlements', icon: FileText },
        { name: 'Dealership & Staff', href: '/seller/organization', icon: Building2 },
      ],
    },
  ];

  // Inspector navigation groups
  const inspectorGroups: NavGroup[] = [
    {
      label: 'Inspection Operations',
      items: [
        { name: 'Inspector Console', href: '/inspector/dashboard', icon: LayoutDashboard },
        { name: 'Assigned Inspections', href: '/inspector/inspections', icon: ClipboardCheck },
        { name: 'Completed Reports', href: '/inspector/reports', icon: FileCheck },
        { name: 'Communications', href: '/inspector/messages', icon: MessageSquare },
      ],
    },
  ];

  // Admin navigation groups
  const adminGroups: NavGroup[] = [
    {
      label: 'Platform Administration',
      items: [
        { name: 'Admin Overview', href: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Listing Approvals', href: '/admin/listings', icon: Car },
        { name: 'KYC & Verification', href: '/admin/kyc', icon: Shield },
        { name: 'Inspection Orders', href: '/admin/inspections', icon: ClipboardCheck },
      ],
    },
    {
      label: 'Trust & Governance',
      items: [
        { name: 'Transaction Escrow', href: '/admin/transactions', icon: ArrowLeftRight },
        { name: 'Bank Transfer Verification', href: '/admin/payments', icon: CreditCard },
        { name: 'Dispute Arbitration', href: '/admin/disputes', icon: AlertCircle },
        { name: 'Moderation & Security', href: '/admin/moderation', icon: ShieldAlert },
        { name: 'Audit Trail', href: '/admin/audit-logs', icon: Activity },
        { name: 'System Settings', href: '/admin/settings', icon: Settings },
      ],
    },
  ];

  let currentGroups = buyerGroups;
  let portalTitle = 'Buyer Workspace';
  let portalBadge = 'Verified Buyer';

  if (isAdminRoute || (isAdmin && !isBuyerRoute && !isSellerRoute && !isInspectorRoute)) {
    currentGroups = adminGroups;
    portalTitle = 'Platform Admin';
    portalBadge = user?.globalRole ? user.globalRole.replace('_', ' ') : 'Administrator';
  } else if (isInspectorRoute || (isInspector && !isBuyerRoute && !isSellerRoute)) {
    currentGroups = inspectorGroups;
    portalTitle = 'Inspector Console';
    portalBadge = 'Certified Inspector';
  } else if (isSellerRoute || (isSeller && !isBuyerRoute)) {
    currentGroups = sellerGroups;
    portalTitle = activeOrg?.name || 'Seller Workspace';
    portalBadge = activeOrg?.orgType || 'Commercial Dealer';
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.03,
        delayChildren: 0.02,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, x: shouldReduceMotion ? 0 : -6 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.2, ease: 'easeOut' },
    },
  };

  const userInitial = user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U';

  return (
    <aside
      aria-label="Workspace navigation"
      className={cn(
        'w-64 border-r border-slate-800 bg-slate-900 text-slate-300 flex flex-col h-full shrink-0 shadow-lg select-none',
        className
      )}
    >
      {/* Platform Brand Header */}
      <div className="p-4 border-b border-slate-800/80">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg p-0.5"
          onClick={onClose}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-slate-950 font-black text-xs shadow-xs group-hover:bg-emerald-400 transition-colors">
            AT
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-white text-sm tracking-tight leading-none">
              AUTOTRUST
            </span>
            <span className="text-[10px] font-semibold text-emerald-400/90 tracking-wider uppercase mt-1">
              Vehicle Exchange
            </span>
          </div>
        </Link>

        {/* Workspace Identifier */}
        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800/60">
          <span className="text-xs font-semibold text-slate-200 truncate max-w-[130px]">
            {portalTitle}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/90 text-emerald-400 font-medium border border-slate-700/80 shadow-2xs">
            {portalBadge}
          </span>
        </div>
      </div>

      {/* User Profile Card Header */}
      <div className="p-3 mx-3 my-2.5 rounded-xl bg-slate-800/50 border border-slate-800 flex items-center gap-3">
        <div
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-sm font-bold text-slate-950 shadow-xs ring-1 ring-emerald-400/30"
          aria-label={`Avatar for ${user?.fullName || 'User'}`}
        >
          {userInitial}
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <p className="text-xs font-semibold text-white truncate">
              {user?.fullName || 'Authenticated User'}
            </p>
            <BadgeCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          </div>
          <p className="text-[11px] text-slate-400 truncate">{user?.email || 'user@platform.local'}</p>
        </div>
      </div>

      {/* Role Navigation Switcher (for multi-role users) */}
      {(isAdmin || isSeller || isInspector) && (
        <div className="px-3 pt-1 pb-2 border-b border-slate-800/60">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1.5">
            Switch Workspace
          </p>
          <div className="grid grid-cols-2 gap-1 text-[11px] font-medium">
            <Link
              href="/buyer/dashboard"
              onClick={onClose}
              className={cn(
                'px-2 py-1 rounded-md text-center truncate transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none',
                isBuyerRoute
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold'
                  : 'hover:bg-slate-800 text-slate-400'
              )}
            >
              Buyer
            </Link>
            {isSeller && (
              <Link
                href="/seller/dashboard"
                onClick={onClose}
                className={cn(
                  'px-2 py-1 rounded-md text-center truncate transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none',
                  isSellerRoute
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold'
                    : 'hover:bg-slate-800 text-slate-400'
                )}
              >
                Dealer
              </Link>
            )}
            {isInspector && (
              <Link
                href="/inspector/dashboard"
                onClick={onClose}
                className={cn(
                  'px-2 py-1 rounded-md text-center truncate transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none',
                  isInspectorRoute
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold'
                    : 'hover:bg-slate-800 text-slate-400'
                )}
              >
                Inspector
              </Link>
            )}
            {isAdmin && (
              <Link
                href="/admin/dashboard"
                onClick={onClose}
                className={cn(
                  'px-2 py-1 rounded-md text-center truncate transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none',
                  isAdminRoute
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold'
                    : 'hover:bg-slate-800 text-slate-400'
                )}
              >
                Admin
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Main Navigation List */}
      <nav
        role="navigation"
        aria-label="Workspace sidebar links"
        className="flex-1 overflow-y-auto px-3 py-2 space-y-4 focus-visible:outline-none"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          {currentGroups.map((group, groupIdx) => (
            <div key={group.label || groupIdx} className="space-y-1">
              {group.label && (
                <div className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/' &&
                      item.href !== '/marketplace' &&
                      pathname.startsWith(`${item.href}/`));
                  const Icon = item.icon;

                  return (
                    <motion.div key={item.name} variants={itemVariants}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none',
                          isActive
                            ? 'bg-slate-800 text-white font-semibold shadow-xs border-l-2 border-emerald-400'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                        )}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <Icon
                            className={cn(
                              'w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-105',
                              isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'
                            )}
                          />
                          <span className="truncate">{item.name}</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          {item.badge && (
                            <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              {item.badge}
                            </span>
                          )}
                          <ChevronRight
                            className={cn(
                              'w-3.5 h-3.5 transition-all duration-200',
                              isActive
                                ? 'text-emerald-400 opacity-100 translate-x-0'
                                : 'text-slate-500 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                            )}
                          />
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </motion.div>
      </nav>

      {/* Footer Profile & Logout Controls */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/90">
        <button
          type="button"
          onClick={() => {
            if (onClose) onClose();
            logout();
          }}
          aria-label="Sign out of platform session"
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-xl transition-all duration-200 border border-transparent hover:border-rose-900/40 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
        >
          <div className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            <span>Sign Out Session</span>
          </div>
          <span className="text-[10px] text-rose-400/80 font-mono">End Auth</span>
        </button>
      </div>
    </aside>
  );
}

export const Menu = UserProfileSidebar;
export default UserProfileSidebar;
