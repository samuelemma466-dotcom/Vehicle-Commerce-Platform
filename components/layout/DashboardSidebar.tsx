'use client';

import React from 'react';
import { UserProfileSidebar, UserProfileSidebarProps } from '@/components/ui/menu';

export function DashboardSidebar({ onClose, className, collapsed }: UserProfileSidebarProps) {
  return <UserProfileSidebar onClose={onClose} className={className} collapsed={collapsed} />;
}

export default DashboardSidebar;

