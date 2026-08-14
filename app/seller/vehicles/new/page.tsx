'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { api } from '@/lib/api-client';
import {
  Car,
  ShieldCheck,
  FileCheck,
  Image as ImageIcon,
  ArrowRight,
  Plus,
  Trash2,
} from 'lucide-react';

export default function NewVehiclePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    category: 'PASSENGER_CAR',
    make: '',
    model: '',
    year: new Date().getFullYear().toString(),
    vin: '',
    bodyType: 'SEDAN',
    mileage: '',
    mileageUnit: 'KM',
    fuelType: 'PETROL',
    transmission: 'AUTOMATIC',
    engineCapacity: '',
    exteriorColor: '',
    interiorColor: '',
    titleStatus: 'CLEAN',
    askingPrice: '',
    currency: 'USD',
    description: '',
  });

  const [mediaUrls, setMediaUrls] = useState<string[]>([
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80',
  ]);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddMediaUrl = () => {
    setMediaUrls((prev) => [...prev, '']);
  };

  const handleUpdateMediaUrl = (idx: number, val: string) => {
    const next = [...mediaUrls];
    next[idx] = val;
    setMediaUrls(next);
  };

  const handleRemoveMediaUrl = (idx: number) => {
    setMediaUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const validMedia = mediaUrls
        .filter((u) => u.trim().length > 0)
        .map((url, index) => ({
          url: url.trim(),
          mediaType: 'IMAGE',
          isPrimary: index === 0,
        }));

      const res = await api.vehicles.create({
        category: formData.category,
        make: formData.make,
        model: formData.model,
        year: Number(formData.year),
        vin: formData.vin.trim().toUpperCase(),
        bodyType: formData.bodyType,
        mileage: Number(formData.mileage),
        mileageUnit: formData.mileageUnit,
        fuelType: formData.fuelType,
        transmission: formData.transmission,
        engineCapacity: formData.engineCapacity ? Number(formData.engineCapacity) : undefined,
        exteriorColor: formData.exteriorColor,
        interiorColor: formData.interiorColor,
        titleStatus: formData.titleStatus,
        askingPrice: formData.askingPrice ? Number(formData.askingPrice) : undefined,
        currency: formData.currency,
        description: formData.description,
        media: validMedia.length > 0 ? validMedia : undefined,
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/seller/vehicles');
        }, 1800);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit vehicle');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Consign New Vehicle"
      subtitle="Submit a car, commercial truck, electric vehicle, or heavy equipment for inspection and listing"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {error && <Alert variant="error">{error}</Alert>}
        {success && (
          <Alert variant="success">
            Vehicle successfully submitted! Platform inspection workflow has been queued.
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Classification & Identification */}
          <Card>
            <CardHeader>
              <CardTitle>1. Vehicle Taxonomy & Identification</CardTitle>
              <p className="text-xs text-slate-500">Universal classification across all automotive classes</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
                    Vehicle Category *
                  </label>
                  <Select
                    value={formData.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    options={[
                      { value: 'PASSENGER_CAR', label: 'Passenger Car / Sedan / Coupe' },
                      { value: 'SUV', label: 'SUV & Crossover' },
                      { value: 'TRUCK', label: 'Truck & Pickup' },
                      { value: 'COMMERCIAL', label: 'Commercial Vehicle & Van' },
                      { value: 'ELECTRIC_VEHICLE', label: 'Battery Electric / Hybrid' },
                      { value: 'HEAVY_DUTY', label: 'Heavy-Duty & Logistics Transport' },
                      { value: 'CONSTRUCTION', label: 'Construction & Agricultural' },
                      { value: 'MOTORCYCLE', label: 'Motorcycle / Tricycle' },
                      { value: 'SPECIAL_PURPOSE', label: 'Special Purpose' },
                    ]}
                  />
                </div>

                <div>
                  <Input
                    label="VIN / Chassis Number *"
                    required
                    placeholder="e.g. 1HGCR2F83HA000000"
                    value={formData.vin}
                    onChange={(e) => updateField('vin', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Input
                    label="Make / Manufacturer *"
                    required
                    placeholder="e.g. Toyota, CAT, Scania"
                    value={formData.make}
                    onChange={(e) => updateField('make', e.target.value)}
                  />
                </div>
                <div>
                  <Input
                    label="Model *"
                    required
                    placeholder="e.g. Camry, F-150, 320D"
                    value={formData.model}
                    onChange={(e) => updateField('model', e.target.value)}
                  />
                </div>
                <div>
                  <Input
                    label="Model Year *"
                    type="number"
                    required
                    min={1950}
                    max={2030}
                    value={formData.year}
                    onChange={(e) => updateField('year', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Technical Specs */}
          <Card>
            <CardHeader>
              <CardTitle>2. Powertrain & Mileage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
                    Powertrain / Fuel *
                  </label>
                  <Select
                    value={formData.fuelType}
                    onChange={(e) => updateField('fuelType', e.target.value)}
                    options={[
                      { value: 'PETROL', label: 'Petrol / Gasoline' },
                      { value: 'DIESEL', label: 'Diesel' },
                      { value: 'HYBRID', label: 'Hybrid (HEV/PHEV)' },
                      { value: 'ELECTRIC', label: 'Battery Electric (BEV)' },
                      { value: 'CNG', label: 'CNG / Gas' },
                    ]}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
                    Transmission *
                  </label>
                  <Select
                    value={formData.transmission}
                    onChange={(e) => updateField('transmission', e.target.value)}
                    options={[
                      { value: 'AUTOMATIC', label: 'Automatic' },
                      { value: 'MANUAL', label: 'Manual' },
                      { value: 'CVT', label: 'CVT' },
                      { value: 'DUAL_CLUTCH', label: 'Dual-Clutch' },
                    ]}
                  />
                </div>

                <div>
                  <Input
                    label="Mileage (Odometer) *"
                    type="number"
                    required
                    placeholder="e.g. 45000"
                    value={formData.mileage}
                    onChange={(e) => updateField('mileage', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Input
                    label="Engine Capacity (Liters)"
                    placeholder="e.g. 2.5"
                    value={formData.engineCapacity}
                    onChange={(e) => updateField('engineCapacity', e.target.value)}
                  />
                </div>
                <div>
                  <Input
                    label="Exterior Color"
                    placeholder="e.g. Metallic Silver"
                    value={formData.exteriorColor}
                    onChange={(e) => updateField('exteriorColor', e.target.value)}
                  />
                </div>
                <div>
                  <Input
                    label="Interior Trim"
                    placeholder="e.g. Black Leather"
                    value={formData.interiorColor}
                    onChange={(e) => updateField('interiorColor', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Pricing & Consignment Terms */}
          <Card>
            <CardHeader>
              <CardTitle>3. Valuation & Consignment Price</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Target Asking Price ($ USD) *"
                    type="number"
                    required
                    placeholder="e.g. 38500"
                    value={formData.askingPrice}
                    onChange={(e) => updateField('askingPrice', e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
                    Title & Lien Status *
                  </label>
                  <Select
                    value={formData.titleStatus}
                    onChange={(e) => updateField('titleStatus', e.target.value)}
                    options={[
                      { value: 'CLEAN', label: 'Clean Title (No Liens)' },
                      { value: 'FINANCED', label: 'Active Lien / Bank Payoff Required' },
                      { value: 'EXPORT_READY', label: 'Export / Customs Cleared' },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
                  Consignor Description & Vehicle History
                </label>
                <Textarea
                  rows={4}
                  placeholder="Describe service history, modifications, fleet maintenance records, or special equipment."
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Vehicle Photos */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>4. Vehicle Imagery & Documentation URLs</CardTitle>
                <p className="text-xs text-slate-500">Provide direct image URLs for exterior, interior, and odometer</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddMediaUrl}
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Image URL
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {mediaUrls.map((url, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    placeholder="https://images.example.com/vehicle.jpg"
                    value={url}
                    onChange={(e) => handleUpdateMediaUrl(idx, e.target.value)}
                    className="flex-1"
                  />
                  {mediaUrls.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMediaUrl(idx)}
                      className="p-2 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Consignment Trust Notice */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Next Steps after Submission:</span> An authorized AutoTrust inspector will be scheduled for a multi-point physical diagnostic. Once approved, the listing goes live on the global exchange with full escrow protection.
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => router.push('/seller/vehicles')}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isLoading}
              className="font-bold"
            >
              Submit for Platform Inspection <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

        </form>
      </div>
    </DashboardLayout>
  );
}
