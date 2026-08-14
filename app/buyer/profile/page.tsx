'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import {
  User,
  ShieldCheck,
  Upload,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  MapPin,
  Save,
} from 'lucide-react';

export default function BuyerProfilePage() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || 'Verified Buyer');
  const [phone, setPhone] = useState(user?.phone || '+1 (555) 234-8901');
  const [address, setAddress] = useState('450 Automotive Way, Austin, TX 78701');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Profile & KYC Verification</h1>
            <p className="text-sm text-slate-500">
              Manage your personal identity credentials, delivery address, and escrow signatory authorizations.
            </p>
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            Tier 2 KYC Verified
          </Badge>
        </div>

        {saveSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Profile and address credentials updated successfully.</span>
          </div>
        )}

        {/* KYC Verification Tier Overview */}
        <Card className="bg-slate-50 border-slate-200">
          <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Government Identity Verified</h3>
                <p className="text-xs text-slate-500">
                  Passport ID & Proof of Residential Address confirmed. Eligible for unlimited escrow transaction volume.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="text-xs">
              View Verified Certificate
            </Button>
          </CardContent>
        </Card>

        {/* Edit Profile Form */}
        <form onSubmit={handleSave} className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Legal Name</label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address (Immutable)</label>
                  <Input
                    value={user?.email || 'buyer@example.com'}
                    disabled
                    className="text-xs bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (Platform Auth Only)</label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="text-xs"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Never shared with sellers or third parties.</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Primary Delivery & Title Address</label>
                  <Input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" size="sm" className="bg-slate-900 hover:bg-slate-800 text-white text-xs">
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </DashboardLayout>
  );
}
