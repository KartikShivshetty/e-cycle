'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { validateDisposalRequest, FieldErrors } from '@/lib/validation';
import {
  Truck,
  Building2,
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

const TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
];

function DisposalRequestContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const preselectedItemId = searchParams.get('itemId');
  const preselectedRecyclerId = searchParams.get('recyclerId');

  const [wasteItems, setWasteItems] = useState<any[]>([]);
  const [recyclers, setRecyclers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [selectedItemId, setSelectedItemId] = useState<string>(preselectedItemId || '');
  const [selectedRecyclerId, setSelectedRecyclerId] = useState<string>(preselectedRecyclerId || '');
  const [disposalMethod, setDisposalMethod] = useState<'pickup' | 'drop_off'>('pickup');
  const [pickupAddress, setPickupAddress] = useState(user?.profile?.address || '');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[1]);
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    async function loadInitial() {
      try {
        const [itemsRes, recyclersRes] = await Promise.all([
          api.getUserWasteItems().catch(() => ({ items: [] })),
          api.getRecyclers().catch(() => ({ recyclers: [] })),
        ]);

        setWasteItems(itemsRes.items || []);
        setRecyclers(recyclersRes.recyclers || []);

        if (!preselectedItemId && itemsRes.items?.length > 0) {
          setSelectedItemId(String(itemsRes.items[0].id));
        }

        if (!preselectedRecyclerId && recyclersRes.recyclers?.length > 0) {
          setSelectedRecyclerId(String(recyclersRes.recyclers[0].id));
        }

        // Default tomorrow date
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setPreferredDate(tomorrow.toISOString().split('T')[0]);
      } catch (err: any) {
        console.error('Failed to load disposal prerequisites:', err);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      loadInitial();
    } else {
      router.push('/login');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const errs = validateDisposalRequest({
      wasteItemId: selectedItemId,
      recyclerId: selectedRecyclerId,
      disposalMethod,
      pickupAddress,
      preferredDate,
      preferredTime,
    });
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);

    try {
      const res = await api.createDisposalRequest({
        wasteItemId: Number(selectedItemId),
        recyclerId: Number(selectedRecyclerId),
        disposalMethod,
        pickupAddress: disposalMethod === 'pickup' ? pickupAddress.trim() : null,
        preferredDate,
        preferredTime,
        additionalInstructions,
      });

      if (res.success) {
        router.push('/dashboard?requestSubmitted=true');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit disposal request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading disposal options...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-tint text-xs font-semibold text-eco-primary">
          <Truck className="w-3.5 h-3.5" />
          <span>Step 2 of Disposal Workflow</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-eco-text">
          Schedule E-Waste Disposal Request
        </h1>
        <p className="text-sm text-eco-muted leading-relaxed">
          Select your classified device, choose a local partner, and specify whether you prefer doorstep pickup or personal facility drop-off.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-eco-border p-6 sm:p-10 shadow-subtle">
        {error && (
          <div className="p-3.5 mb-6 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {wasteItems.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <p className="text-sm text-eco-muted">
              You haven&apos;t classified any e-waste items yet.
            </p>
            <button
              onClick={() => router.push('/classify')}
              className="btn-primary text-xs px-5 py-2.5"
            >
              Classify an Item First
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* 1. Select Classified Waste Item */}
            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1.5">
                Select Your Electronic Waste Item *
              </label>
              <select
                value={selectedItemId}
                onChange={(e) => {
                  setSelectedItemId(e.target.value);
                  if (fieldErrors.wasteItemId) setFieldErrors({ ...fieldErrors, wasteItemId: '' });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
              >
                {wasteItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    #{item.id} — {item.item_name} ({item.category_name}) [Qty: {item.quantity}]
                  </option>
                ))}
              </select>
              {fieldErrors.wasteItemId && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.wasteItemId}</p>}
            </div>

            {/* 2. Select Recycler */}
            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1.5">
                Select Destination Recycling Facility *
              </label>
              <select
                value={selectedRecyclerId}
                onChange={(e) => setSelectedRecyclerId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
              >
                {recyclers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.business_name} ({r.locality}, {r.city}) — {r.recycler_type}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Disposal Method: Pickup vs Drop-off */}
            <div>
              <label className="block text-xs font-semibold text-eco-text mb-2">
                Disposal Method *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDisposalMethod('pickup')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    disposalMethod === 'pickup'
                      ? 'border-eco-primary bg-eco-tint text-eco-primary font-semibold shadow-subtle'
                      : 'border-eco-border bg-white text-eco-muted hover:border-eco-secondary'
                  }`}
                >
                  <Truck className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs block font-bold">Doorstep Pickup</span>
                    <span className="text-[11px] text-eco-muted font-normal block mt-0.5">
                      Recycler logistics agent collects directly from your address.
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDisposalMethod('drop_off')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    disposalMethod === 'drop_off'
                      ? 'border-eco-primary bg-eco-tint text-eco-primary font-semibold shadow-subtle'
                      : 'border-eco-border bg-white text-eco-muted hover:border-eco-secondary'
                  }`}
                >
                  <Building2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs block font-bold">Personal Drop-off</span>
                    <span className="text-[11px] text-eco-muted font-normal block mt-0.5">
                      Hand over in person at the partner collection kiosk.
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Pickup Address if method === 'pickup' */}
            {disposalMethod === 'pickup' && (
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Pickup Address (Bengaluru) *
                </label>
                <input
                  type="text"
                  value={pickupAddress}
                  onChange={(e) => {
                    setPickupAddress(e.target.value);
                    if (fieldErrors.pickupAddress) setFieldErrors({ ...fieldErrors, pickupAddress: '' });
                  }}
                  placeholder="Apartment name, Flat number, Street, Locality"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.pickupAddress ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.pickupAddress && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.pickupAddress}</p>}
              </div>
            )}

            {/* Date and Time Slot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Preferred Date *
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => {
                    setPreferredDate(e.target.value);
                    if (fieldErrors.preferredDate) setFieldErrors({ ...fieldErrors, preferredDate: '' });
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.preferredDate ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.preferredDate && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.preferredDate}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Preferred Time Slot *
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Additional Instructions */}
            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">
                Additional Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={additionalInstructions}
                onChange={(e) => setAdditionalInstructions(e.target.value)}
                placeholder="Gate code, landmark, packaging state, device boxed..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-eco-bg border border-eco-border text-[11px] text-eco-muted space-y-1">
              <span className="font-semibold text-eco-text block">Accountable Lifecycle Notice:</span>
              <p>
                Submitting this request alerts the chosen recycler. Your EcoPoints (50 pts) will be awarded once the recycler records the actual physical weight and completes processing.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3.5 text-sm disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Request...</span>
                </>
              ) : (
                <>
                  <span>Confirm and Submit Disposal Request</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function DisposalRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
          <p className="text-xs text-eco-muted">Loading disposal scheduling interface...</p>
        </div>
      }
    >
      <DisposalRequestContent />
    </Suspense>
  );
}
