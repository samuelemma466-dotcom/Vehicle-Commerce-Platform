import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister';

export const metadata: Metadata = {
  title: 'AUTARI — Africa’s Luxury Automotive Marketplace',
  description: 'Discover exceptional vehicles, trusted sellers and a more considered way to buy your next car across Africa.',
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased font-sans" suppressHydrationWarning>
        <AuthProvider><ServiceWorkerRegister />{children}</AuthProvider>
      </body>
    </html>
  );
}
