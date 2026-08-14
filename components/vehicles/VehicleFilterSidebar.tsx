'use client';

import React from 'react';
import { Select, Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Filter, RotateCcw } from 'lucide-react';

export interface VehicleFilters {
  category?: string;
  make?: string;
  fuelType?: string;
  transmission?: string;
  minPrice?: string;
  maxPrice?: string;
  search?: string;
}

interface VehicleFilterSidebarProps {
  filters: VehicleFilters;
  onChange: (filters: VehicleFilters) => void;
  onReset: () => void;
}

export function VehicleFilterSidebar({
  filters,
  onChange,
  onReset,
}: VehicleFilterSidebarProps) {
  const updateFilter = (key: keyof VehicleFilters, value: string) => {
    onChange({ ...filters, [key]: value || undefined });
  };

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'PASSENGER_CAR', label: 'Passenger Cars / Sedans' },
    { value: 'SUV', label: 'SUVs & Crossovers' },
    { value: 'TRUCK', label: 'Trucks & Pickups' },
    { value: 'COMMERCIAL', label: 'Commercial & Vans' },
    { value: 'ELECTRIC_VEHICLE', label: 'Electric & Hybrid' },
    { value: 'HEAVY_DUTY', label: 'Heavy-Duty & Transport' },
    { value: 'CONSTRUCTION', label: 'Construction & Special' },
    { value: 'MOTORCYCLE', label: 'Motorcycles & Trikes' },
  ];

  const fuelTypes = [
    { value: '', label: 'All Fuel Types' },
    { value: 'PETROL', label: 'Petrol / Gasoline' },
    { value: 'DIESEL', label: 'Diesel' },
    { value: 'HYBRID', label: 'Hybrid (HEV/PHEV)' },
    { value: 'ELECTRIC', label: 'Battery Electric (BEV)' },
    { value: 'CNG', label: 'CNG / LPG' },
  ];

  const transmissions = [
    { value: '', label: 'All Transmissions' },
    { value: 'AUTOMATIC', label: 'Automatic' },
    { value: 'MANUAL', label: 'Manual' },
    { value: 'CVT', label: 'CVT' },
    { value: 'DUAL_CLUTCH', label: 'Dual-Clutch' },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <Filter className="w-4 h-4 text-emerald-600" />
          Filter Catalog
        </div>
        <button
          onClick={onReset}
          className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
          Vehicle Category
        </label>
        <Select
          value={filters.category || ''}
          onChange={(e) => updateFilter('category', e.target.value)}
          options={categories}
        />
      </div>

      {/* Make */}
      <div>
        <Input
          label="Make / Brand"
          placeholder="e.g. Toyota, Mercedes, CAT"
          value={filters.make || ''}
          onChange={(e) => updateFilter('make', e.target.value)}
        />
      </div>

      {/* Fuel Type */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
          Powertrain / Fuel
        </label>
        <Select
          value={filters.fuelType || ''}
          onChange={(e) => updateFilter('fuelType', e.target.value)}
          options={fuelTypes}
        />
      </div>

      {/* Transmission */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
          Transmission
        </label>
        <Select
          value={filters.transmission || ''}
          onChange={(e) => updateFilter('transmission', e.target.value)}
          options={transmissions}
        />
      </div>

      {/* Price Range */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
          Price Range ($ USD)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            placeholder="Min Price"
            value={filters.minPrice || ''}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
          />
          <Input
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice || ''}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
