'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import {
  Building2,
  Users,
  ShieldCheck,
  Plus,
  Mail,
  UserCheck,
  CheckCircle2,
} from 'lucide-react';

export default function SellerOrganizationPage() {
  const { activeOrg } = useAuth();
  const [orgName, setOrgName] = useState(activeOrg?.name || 'Apex Motor Group LLC');
  const [licenseNumber, setLicenseNumber] = useState('DL-88219-TX');
  const [staff, setStaff] = useState([
    { id: '1', name: 'Sarah Jenkins', email: 's.jenkins@apexmotors.com', role: 'DEALER_ADMIN', status: 'ACTIVE' },
    { id: '2', name: 'David Miller', email: 'd.miller@apexmotors.com', role: 'INVENTORY_MANAGER', status: 'ACTIVE' },
  ]);

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dealership & Staff Management</h1>
            <p className="text-sm text-slate-500">
              Manage dealership profile, state motor vehicle dealer license credentials, and authorized sales personnel.
            </p>
          </div>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            Licensed Dealership Verified
          </Badge>
        </div>

        {/* Dealership Profile */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-bold text-slate-900">Dealership Organization Profile</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Dealership Legal Name</label>
                <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} className="text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State Dealer License #</label>
                <Input value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} className="text-xs font-mono" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Staff Members List */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-slate-900">
              Authorized Team Members ({staff.length})
            </CardTitle>
            <Button size="sm" className="bg-slate-900 text-white hover:bg-slate-800 text-xs">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Invite Team Member
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {staff.map((member) => (
                <div key={member.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{member.name}</span>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px]">
                          {member.role.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 font-mono">{member.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                      {member.status}
                    </Badge>
                    <Button variant="ghost" size="sm" className="h-8 text-xs text-slate-600">
                      Manage Role
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
