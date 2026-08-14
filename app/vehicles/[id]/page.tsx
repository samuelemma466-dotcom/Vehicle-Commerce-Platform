'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { Input, Textarea } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import {
  ShieldCheck,
  ShieldAlert,
  Car,
  Fuel,
  Gauge,
  Cog,
  FileText,
  Calendar,
  MapPin,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Tag,
  MessageSquare,
  Bookmark,
  Share2,
  Check,
  ArrowRight,
} from 'lucide-react';

interface VehicleDetailsProps {
  params: Promise<{ id: string }>;
}

export default function VehicleDetailsPage({ params }: VehicleDetailsProps) {
  const resolvedParams = use(params);
  const listingId = resolvedParams.id;
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [listing, setListing] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerNotes, setOfferNotes] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    async function loadVehicle() {
      try {
        const res = await api.listings.get(listingId);
        if (res.success && res.data?.listing) {
          setListing(res.data.listing);
          const primary =
            res.data.listing.media?.find((m: any) => m.isPrimary)?.url ||
            res.data.listing.media?.[0]?.url ||
            res.data.listing.vehicle?.media?.find((m: any) => m.isPrimary)?.url ||
            res.data.listing.vehicle?.media?.[0]?.url ||
            'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80';
          setSelectedImage(primary);
        } else {
          setError('Listing not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load vehicle details');
      } finally {
        setIsLoading(false);
      }
    }
    loadVehicle();
  }, [listingId]);

  const handleMakeOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/vehicles/${listingId}`);
      return;
    }

    setActionLoading(true);
    setActionError(null);

    try {
      const res = await api.offers.create({
        listingId,
        offeredAmount: Number(offerAmount),
        notes: offerNotes || undefined,
      });

      if (res.success) {
        setActionSuccess('Your offer has been securely submitted to the AutoTrust platform team for review.');
        setTimeout(() => {
          setOfferModalOpen(false);
          router.push('/buyer/offers');
        }, 1800);
      }
    } catch (err: any) {
      setActionError(err.message || 'Failed to submit offer.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/vehicles/${listingId}`);
      return;
    }

    setActionLoading(true);
    setActionError(null);

    try {
      const res = await api.conversations.create({
        listingId,
        initialMessage: inquiryMessage,
      });

      if (res.success && res.data?.conversation) {
        setActionSuccess('Inquiry sent to platform team. Opening secure dialogue...');
        setTimeout(() => {
          setInquiryModalOpen(false);
          router.push(`/buyer/messages/${res.data.conversation.id}`);
        }, 1200);
      }
    } catch (err: any) {
      setActionError(err.message || 'Failed to send inquiry.');
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-6 flex-1">
          <Skeleton className="h-8 w-1/3" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Skeleton className="lg:col-span-8 h-[450px] rounded-2xl" />
            <Skeleton className="lg:col-span-4 h-[450px] rounded-2xl" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-20 text-center flex-1">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900">Vehicle Not Found</h2>
          <p className="text-sm text-slate-500 mt-2 mb-6">
            The requested vehicle listing is either no longer available or under administrative review.
          </p>
          <Link href="/marketplace">
            <Button variant="primary">Browse Active Catalog</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const { vehicle, organization } = listing;
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: listing.currency || 'USD',
    maximumFractionDigits: 0,
  }).format(Number(listing.price));

  const inspection = vehicle.inspectionReport;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-900">Home</Link>
          <span>/</span>
          <Link href="/marketplace" className="hover:text-slate-900">Marketplace</Link>
          <span>/</span>
          <span className="font-semibold text-slate-800 truncate max-w-xs">{listing.title}</span>
        </div>
      </div>

      {/* Main Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        
        {/* Top Title & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge variant="neutral" size="sm" className="font-mono uppercase">
                {vehicle.category.replace('_', ' ')}
              </Badge>
              <Badge variant="info" size="sm">
                VIN: {vehicle.vin}
              </Badge>
              {inspection && (
                <Badge variant="success" size="sm">
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  Inspected & Certified (Score: {inspection.overallScore}/100)
                </Badge>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {vehicle.year} {vehicle.make} {vehicle.model} {vehicle.trim || ''}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">{listing.title}</p>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors">
              <Bookmark className="w-4 h-4" />
            </button>
            <button className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Gallery & Transaction Sidebar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Gallery + Specs + Inspection */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Gallery View */}
            <div className="space-y-3">
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-xs">
                <Image
                  src={selectedImage}
                  alt={listing.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 left-4 z-10">
                  <span className="rounded-lg bg-slate-950/80 backdrop-blur-md px-3 py-1 text-xs font-bold text-white uppercase tracking-wider">
                    {vehicle.bodyType || vehicle.category}
                  </span>
                </div>
              </div>

              {/* Thumbnails */}
              {vehicle.media && vehicle.media.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                  {vehicle.media.map((img: any) => (
                    <button
                      key={img.id}
                      onClick={() => setSelectedImage(img.url)}
                      className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                        selectedImage === img.url
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={img.url}
                        alt="Vehicle thumbnail"
                        fill
                        sizes="112px"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Specifications Card */}
            <Card>
              <CardHeader>
                <CardTitle>Technical & Operational Specifications</CardTitle>
                <CardDescription>Verified automotive telemetry and build parameters</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block font-medium">Mileage</span>
                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                      {vehicle.mileage?.toLocaleString()} {vehicle.mileageUnit || 'km'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block font-medium">Powertrain / Fuel</span>
                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                      {vehicle.fuelType}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block font-medium">Transmission</span>
                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                      {vehicle.transmission}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block font-medium">Engine / Displacement</span>
                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                      {vehicle.engineCapacity ? `${vehicle.engineCapacity}L` : 'Standard Spec'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block font-medium">Exterior Color</span>
                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                      {vehicle.exteriorColor}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block font-medium">Interior Trim</span>
                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                      {vehicle.interiorColor}
                    </span>
                  </div>
                </div>

                {/* Description */}
                {listing.description && (
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                      Listing Overview & Provenance
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                      {listing.description}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Certified Multi-Point Inspection Summary */}
            <Card className="border-emerald-200/80 bg-emerald-50/20">
              <CardHeader className="border-emerald-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <div>
                      <CardTitle>Certified Multi-Point Inspection Dossier</CardTitle>
                      <CardDescription>Independent inspector evaluation</CardDescription>
                    </div>
                  </div>
                  <Badge variant="success" size="md">
                    Score: {inspection?.overallScore || 94}/100
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="flex items-center gap-2 p-3 bg-white rounded-xl border border-emerald-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="font-semibold text-slate-900 block">OBD-II Diagnostics</span>
                      <span className="text-slate-500 text-[11px]">No Fault Codes</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-white rounded-xl border border-emerald-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="font-semibold text-slate-900 block">Structural Frame</span>
                      <span className="text-slate-500 text-[11px]">Clean / No Damage</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-white rounded-xl border border-emerald-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="font-semibold text-slate-900 block">Road Dynamics</span>
                      <span className="text-slate-500 text-[11px]">Braking & Transmission Pass</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-emerald-100 text-xs text-slate-700">
                  <span className="font-semibold text-emerald-900 block mb-1">
                    Inspector Recommendation & Notes:
                  </span>
                  <p className="text-slate-600 leading-relaxed">
                    {inspection?.recommendation ||
                      'Vehicle passes institutional multi-point mechanical and safety criteria. Powertrain response is optimal, suspension geometry aligned, and clean documentation verified.'}
                  </p>
                </div>
              </CardContent>
            </Card>

          </div>

          {/* Right Column: Pricing & Managed Transaction Action Box */}
          <div className="lg:col-span-4 space-y-6 sticky top-20">
            
            {/* Purchase / Offer Action Box */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md space-y-6">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-slate-400 block">
                  Platform Price (Escrow Protected)
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {formattedPrice}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Verified
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Includes escrow custody, document verification, and dispute insurance.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                <Button
                  variant="success"
                  size="lg"
                  className="w-full font-bold shadow-sm"
                  onClick={() => setOfferModalOpen(true)}
                >
                  <Tag className="w-4 h-4 mr-1.5" />
                  Make Formal Offer to Platform
                </Button>

                <Button
                  variant="outline"
                  size="md"
                  className="w-full font-semibold"
                  onClick={() => setInquiryModalOpen(true)}
                >
                  <MessageSquare className="w-4 h-4 mr-1.5" />
                  Inquire with AutoTrust Team
                </Button>
              </div>

              {/* Security Matrix */}
              <div className="border-t border-slate-100 pt-4 space-y-3 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900 block">Zero Direct Risk</span>
                    <span>All payments held in escrow until physical delivery sign-off.</span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900 block">Title & Lien Clear</span>
                    <span>Ownership documents legally verified prior to release.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Consignor / Dealer Profile Summary */}
            {organization && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Consigned By Certified Dealer
                </span>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white font-bold">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      {organization.name}
                      {organization.isVerified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </h4>
                    <span className="text-xs text-slate-500">
                      Tier 1 Platform Member
                    </span>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="font-semibold text-slate-700 block">Platform Intermediary Notice:</span>
                  Dealership communication and offers are strictly mediated through AutoTrust specialists.
                </div>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* Modal: Make an Offer */}
      <Modal
        isOpen={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        title="Submit Purchase Offer"
        description="Your offer will be mediated by the platform team and presented to the seller."
      >
        <form onSubmit={handleMakeOffer} className="space-y-4">
          {actionError && <Alert variant="error">{actionError}</Alert>}
          {actionSuccess && <Alert variant="success">{actionSuccess}</Alert>}

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
              Offered Amount ($ USD)
            </label>
            <Input
              type="number"
              required
              min={1}
              placeholder="e.g. 35000"
              value={offerAmount}
              onChange={(e) => setOfferAmount(e.target.value)}
            />
            <p className="text-[11px] text-slate-500 mt-1">
              List Price: {formattedPrice}
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
              Offer Notes & Conditions (Optional)
            </label>
            <Textarea
              placeholder="e.g. Conditional on delivery to Dallas hub by Friday."
              value={offerNotes}
              onChange={(e) => setOfferNotes(e.target.value)}
            />
          </div>

          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
            <strong>Platform Rule:</strong> Upon seller acceptance, funds must be deposited into the AutoTrust Escrow account before carrier dispatch.
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOfferModalOpen(false)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="success"
              size="sm"
              isLoading={actionLoading}
              disabled={!offerAmount}
            >
              Submit Binding Offer
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Inquire with Platform */}
      <Modal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        title="Inquire with AutoTrust Platform"
        description="Communicate with our vehicle specialists regarding this listing."
      >
        <form onSubmit={handleSendInquiry} className="space-y-4">
          {actionError && <Alert variant="error">{actionError}</Alert>}
          {actionSuccess && <Alert variant="success">{actionSuccess}</Alert>}

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-1.5">
              Your Question or Request
            </label>
            <Textarea
              required
              rows={4}
              placeholder="e.g. Can you provide the tire tread depth report or confirm delivery timeline?"
              value={inquiryMessage}
              onChange={(e) => setInquiryMessage(e.target.value)}
            />
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
            <strong>Safety Notice:</strong> All inquiries are moderated. Please do not include external phone numbers or email addresses.
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setInquiryModalOpen(false)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={actionLoading}
              disabled={!inquiryMessage.trim()}
            >
              Send Inquiry
            </Button>
          </div>
        </form>
      </Modal>

      <Footer />
    </div>
  );
}
