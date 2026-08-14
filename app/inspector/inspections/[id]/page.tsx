'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Select } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api-client';
import {
  Wrench,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Car,
  ClipboardCheck,
  Save,
  ArrowRight,
} from 'lucide-react';

interface Props {
  params: Promise<{ id: string }>;
}

interface ChecklistItem {
  key: string;
  category: string;
  label: string;
  status: 'PASS' | 'WARN' | 'FAIL';
  notes: string;
}

export default function InspectionWorkbenchPage({ params }: Props) {
  const resolvedParams = use(params);
  const vehicleId = resolvedParams.id;
  const router = useRouter();

  const [vehicle, setVehicle] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [recommendation, setRecommendation] = useState('APPROVED_FOR_LISTING');
  const [summaryNotes, setSummaryNotes] = useState('');

  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { key: 'obd_scan', category: 'Powertrain', label: 'OBD-II Live Diagnostic Scan', status: 'PASS', notes: 'No active fault codes detected.' },
    { key: 'engine_oil', category: 'Powertrain', label: 'Engine Oil & Fluid Levels', status: 'PASS', notes: 'Levels optimal, no contamination.' },
    { key: 'transmission', category: 'Drivetrain', label: 'Transmission Gear Shifting Response', status: 'PASS', notes: 'Smooth engagement across all gears.' },
    { key: 'frame_integrity', category: 'Structural', label: 'Frame & Chassis Integrity', status: 'PASS', notes: 'Subframe straight, zero structural collision welds.' },
    { key: 'paint_depth', category: 'Body', label: 'Paint Depth & Panel Consistency', status: 'PASS', notes: 'Original factory millage depth verified.' },
    { key: 'brake_pads', category: 'Safety', label: 'Brake Rotor & Pad Life', status: 'PASS', notes: 'Estimated 80%+ remaining thickness.' },
    { key: 'suspension', category: 'Chassis', label: 'Struts, Bushings & Wheel Bearings', status: 'PASS', notes: 'Zero abnormal play or fluid leaks.' },
    { key: 'electrical_ac', category: 'Cabin', label: 'HVAC Air Conditioning & Airbags', status: 'PASS', notes: 'Cold AC output, airbag sensors verified.' },
    { key: 'road_test', category: 'Dynamics', label: 'High-Speed Road Dynamic Stability', status: 'PASS', notes: 'Tracks true under hard emergency braking.' },
  ]);

  useEffect(() => {
    async function loadVehicle() {
      try {
        const res = await api.vehicles.get(vehicleId);
        if (res.success && res.data?.vehicle) {
          setVehicle(res.data.vehicle);
        } else {
          setError('Vehicle not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load vehicle for inspection');
      } finally {
        setIsLoading(false);
      }
    }
    loadVehicle();
  }, [vehicleId]);

  const updateItemStatus = (index: number, status: 'PASS' | 'WARN' | 'FAIL') => {
    const next = [...checklist];
    next[index].status = status;
    setChecklist(next);
  };

  const updateItemNotes = (index: number, notes: string) => {
    const next = [...checklist];
    next[index].notes = notes;
    setChecklist(next);
  };

  // Calculate dynamic overall score based on checklist
  const calculateScore = () => {
    let score = 100;
    checklist.forEach((item) => {
      if (item.status === 'WARN') score -= 8;
      if (item.status === 'FAIL') score -= 25;
    });
    return Math.max(0, score);
  };

  const overallScore = calculateScore();

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await api.inspections.create({
        vehicleId,
        overallScore,
        recommendation: `${recommendation}: ${summaryNotes}`,
        checklistItems: checklist.map((c) => ({
          category: c.category,
          itemKey: c.key,
          label: c.label,
          status: c.status,
          notes: c.notes,
        })),
      });

      if (res.success) {
        setSuccess('Certified inspection report recorded! Listing is now eligible for publication approval.');
        setTimeout(() => {
          router.push('/inspector/dashboard');
        }, 1800);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit inspection report');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Inspection Workbench">
        <Skeleton className="h-64 w-full rounded-2xl" />
      </DashboardLayout>
    );
  }

  if (error || !vehicle) {
    return (
      <DashboardLayout title="Inspection Workbench">
        <Alert variant="error">{error || 'Vehicle not available'}</Alert>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Certified Inspection Workbench"
      subtitle={`${vehicle.year} ${vehicle.make} ${vehicle.model} (VIN: ${vehicle.vin})`}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {error && <Alert variant="error">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        {/* Vehicle Telemetry Summary Header */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {vehicle.year} {vehicle.make} {vehicle.model} {vehicle.trim || ''}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                VIN: {vehicle.vin} • Odometer: {vehicle.mileage?.toLocaleString()} {vehicle.mileageUnit || 'km'} • {vehicle.fuelType}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                Calculated Score
              </span>
              <span className={`text-xl font-extrabold ${overallScore >= 80 ? 'text-emerald-700' : overallScore >= 60 ? 'text-amber-600' : 'text-rose-600'}`}>
                {overallScore}/100
              </span>
            </div>
          </div>
        </div>

        {/* Checklist Form */}
        <form onSubmit={handleSubmitReport} className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Multi-Point Assessment Criteria</CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">Evaluate mechanical, structural, and electronic sub-systems</p>
                </div>
                <Badge variant="neutral" size="sm">
                  {checklist.length} Checkpoints
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100">
              {checklist.map((item, idx) => (
                <div key={item.key} className="py-4 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        {item.category}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {item.label}
                      </span>
                    </div>

                    {/* Status Pill Selectors */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateItemStatus(idx, 'PASS')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                          item.status === 'PASS'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        PASS
                      </button>

                      <button
                        type="button"
                        onClick={() => updateItemStatus(idx, 'WARN')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                          item.status === 'WARN'
                            ? 'bg-amber-500 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        WARN
                      </button>

                      <button
                        type="button"
                        onClick={() => updateItemStatus(idx, 'FAIL')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                          item.status === 'FAIL'
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        FAIL
                      </button>
                    </div>
                  </div>

                  <Input
                    placeholder="Inspector diagnostic remarks for this item..."
                    value={item.notes}
                    onChange={(e) => updateItemNotes(idx, e.target.value)}
                    className="text-xs"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Final Inspector Determination */}
          <Card>
            <CardHeader>
              <CardTitle>Final Inspector Recommendation & Certification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
                  Platform Recommendation Status *
                </label>
                <Select
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  options={[
                    { value: 'APPROVED_FOR_LISTING', label: 'APPROVED — Meets Institutional Certification Standards' },
                    { value: 'REPAIRS_RECOMMENDED', label: 'CONDITIONAL — Minor Discrepancies Noted, Repairs Recommended' },
                    { value: 'REJECTED_SAFETY_FAILURE', label: 'REJECTED — Major Structural / Safety Defect Detected' },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
                  Executive Diagnostic Summary
                </label>
                <Textarea
                  rows={3}
                  placeholder="Summarize overall road handling, engine responsiveness, and any required reconditioning."
                  value={summaryNotes}
                  onChange={(e) => setSummaryNotes(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit Action */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => router.push('/inspector/dashboard')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="success"
              size="md"
              isLoading={isSubmitting}
              className="font-bold shadow-sm"
            >
              <ClipboardCheck className="w-4 h-4 mr-1.5" />
              Sign & Transmit Certified Dossier
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
