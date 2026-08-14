'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { Search, ShieldCheck, Sparkles, Car, Gauge, Fuel, Cog } from 'lucide-react';

export interface AnimatedLoadingSkeletonProps {
  count?: number;
  columns?: 1 | 2 | 3 | 4;
  className?: string;
  showSearchIndicator?: boolean;
  searchLabel?: string;
  compact?: boolean;
}

export function AnimatedVehicleCardSkeleton({
  index = 0,
  isActiveScan = false,
  compact = false,
}: {
  index?: number;
  isActiveScan?: boolean;
  compact?: boolean;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.4,
            ease: [0.25, 0.1, 0.25, 1],
          },
        },
      }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border bg-white shadow-xs transition-all duration-300',
        isActiveScan
          ? 'border-emerald-400/80 ring-2 ring-emerald-500/20 shadow-md shadow-emerald-500/5'
          : 'border-slate-200/90 hover:border-slate-300'
      )}
    >
      {/* Active Scan Ambient Glow */}
      <AnimatePresence>
        {isActiveScan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.04] via-teal-500/[0.02] to-transparent"
          />
        )}
      </AnimatePresence>

      {/* Shimmer Sweep Animation Overlay using Motion */}
      <motion.div
        animate={{
          x: ['-100%', '200%'],
        }}
        transition={{
          repeat: Infinity,
          duration: 2.2,
          ease: 'easeInOut',
          delay: (index % 4) * 0.25,
        }}
        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent skew-x-12 z-10"
      />

      {/* Media / Image Container Skeleton */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-gradient-to-br from-slate-100 via-slate-200/70 to-slate-100">
        {/* Animated Scanning Beam on image placeholder */}
        {isActiveScan && (
          <motion.div
            animate={{
              y: ['0%', '100%', '0%'],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_rgba(16,185,129,0.8)]"
          />
        )}

        {/* Center Vehicle Watermark Placeholder */}
        <div className="absolute inset-0 flex items-center justify-center opacity-30">
          <Car className="h-12 w-12 text-slate-300 animate-pulse" />
        </div>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          {/* Category Pill Skeleton */}
          <div className="h-5 w-20 rounded-full bg-slate-300/80 backdrop-blur-xs animate-pulse" />

          {/* Verification Badge Skeleton */}
          <div className="flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 shadow-xs">
            <ShieldCheck className="h-3 w-3 text-emerald-500/70" />
            <div className="h-3 w-12 rounded bg-slate-200 animate-pulse" />
          </div>
        </div>

        {/* Bottom Metadata Pill */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <div className="h-4 w-14 rounded-md bg-slate-900/40 backdrop-blur-xs animate-pulse" />
        </div>
      </div>

      {/* Content Skeleton Area */}
      <div className={cn('space-y-3.5', compact ? 'p-4' : 'p-5')}>
        {/* Title & Subtitle */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="h-5 w-3/4 rounded-md bg-slate-200 animate-pulse" />
            <div className="h-4 w-10 rounded bg-slate-200 animate-pulse" />
          </div>
          <div className="h-3.5 w-1/2 rounded bg-slate-100 animate-pulse" />
        </div>

        {/* Technical Specs 3-Column Pill Grid */}
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50/90 border border-slate-100/80 p-2.5">
          <div className="flex flex-col items-center justify-center gap-1 text-center">
            <Gauge className="h-3.5 w-3.5 text-slate-300" />
            <div className="h-3 w-12 rounded bg-slate-200 animate-pulse" />
          </div>
          <div className="flex flex-col items-center justify-center gap-1 border-x border-slate-200/60 text-center">
            <Fuel className="h-3.5 w-3.5 text-slate-300" />
            <div className="h-3 w-14 rounded bg-slate-200 animate-pulse" />
          </div>
          <div className="flex flex-col items-center justify-center gap-1 text-center">
            <Cog className="h-3.5 w-3.5 text-slate-300" />
            <div className="h-3 w-12 rounded bg-slate-200 animate-pulse" />
          </div>
        </div>

        {/* Price & Action Button Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-3.5">
          <div className="space-y-1">
            <div className="h-3 w-14 rounded bg-slate-100 animate-pulse" />
            <div className="h-6 w-24 rounded-md bg-slate-200 animate-pulse" />
          </div>

          <div className="h-9 w-24 rounded-xl bg-slate-900/10 animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
}

export function AnimatedLoadingSkeleton({
  count = 6,
  columns = 3,
  className,
  showSearchIndicator = true,
  searchLabel = 'Scanning & indexing verified vehicle inventory...',
  compact = false,
}: AnimatedLoadingSkeletonProps) {
  const [activeScanIndex, setActiveScanIndex] = useState(0);

  // Cycling active scan index across cards
  useEffect(() => {
    if (!showSearchIndicator || count <= 1) return;
    const interval = setInterval(() => {
      setActiveScanIndex((prev) => (prev + 1) % count);
    }, 1400);
    return () => clearInterval(interval);
  }, [count, showSearchIndicator]);

  const gridColumnClasses = {
    1: 'grid-cols-1 max-w-2xl mx-auto',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
        delayChildren: 0.05,
      },
    },
  };

  return (
    <div className={cn('w-full space-y-6', className)}>
      {/* Animated Platform Search & Verification Indicator */}
      {showSearchIndicator && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/[0.06] via-teal-500/[0.03] to-slate-50 px-4 py-3 text-xs shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
              <Sparkles className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '4s' }} />
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-800 tracking-tight">
                {searchLabel}
              </span>
              <p className="text-[11px] text-slate-500">
                Auditing inspection dossiers, verified titles, and platform escrow status
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-medium text-emerald-700">
            <div className="flex items-center gap-1">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Telemetry</span>
            </div>
            <span className="text-slate-300">•</span>
            <span className="text-slate-600">Syncing with Cloud SQL</span>
          </div>
        </motion.div>
      )}

      {/* Staggered Responsive Card Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={cn('grid gap-6', gridColumnClasses[columns] || gridColumnClasses[3])}
      >
        {Array.from({ length: count }).map((_, idx) => (
          <AnimatedVehicleCardSkeleton
            key={idx}
            index={idx}
            isActiveScan={idx === activeScanIndex}
            compact={compact}
          />
        ))}
      </motion.div>
    </div>
  );
}

export default AnimatedLoadingSkeleton;
