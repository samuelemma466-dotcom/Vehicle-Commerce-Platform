import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister';
import { VehicleIntroLoader } from '@/components/brand/VehicleIntroLoader';

export const metadata: Metadata = {
  title: 'AUTARI — Find your next car',
  description: 'Explore cars from trusted sellers, compare your options and get closer to the keys with AUTARI.',
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased font-sans" suppressHydrationWarning>
        <AuthProvider><ServiceWorkerRegister /><VehicleIntroLoader />{children}</AuthProvider>
      </body>
    </html>
  );
}
