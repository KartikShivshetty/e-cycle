'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Truck,
  ArrowRight,
  Shield,
  Layers,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

export default function RecyclerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const recyclerId = Number(params.id);

  const [recycler, setRecycler] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (recyclerId) {
      api
        .getRecyclerById(recyclerId)
        .then((res) => setRecycler(res.recycler))
        .catch((err) => setError(err.message || 'Failed to load recycler details.'))
        .finally(() => setLoading(false));
    }
  }, [recyclerId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading recycler profile...</p>
      </div>
    );
  }

  if (error || !recycler) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-4">
        <h2 className="text-xl font-semibold text-eco-text">Recycler Not Found</h2>
        <p className="text-xs text-eco-muted">{error || 'Requested recycler could not be loaded.'}</p>
        <Link href="/recyclers" className="btn-secondary text-xs px-4 py-2">
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <Link
        href="/recyclers"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-eco-muted hover:text-eco-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Recycler Directory
      </Link>

      {/* Main Recycler Card */}
      <div className="bg-white rounded-3xl border border-eco-border p-6 sm:p-10 shadow-subtle space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-eco-border">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="badge-tag bg-eco-tint text-eco-primary font-medium text-xs">
                {recycler.recycler_type}
              </span>
              <span className="badge-tag bg-neutral-100 text-neutral-600 border border-neutral-200 text-xs">
                {recycler.account_status}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-eco-text">
              {recycler.business_name}
            </h1>
            <p className="text-xs text-eco-muted">
              Primary Point of Contact: <span className="font-semibold text-eco-text">{recycler.contact_person}</span>
            </p>
          </div>

          <Link
            href={`/disposal?recyclerId=${recycler.id}`}
            className="btn-primary text-sm px-6 py-3 self-start"
          >
            <span>Request Disposal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Description & Overview */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-eco-muted">Facility Overview</h3>
          <p className="text-sm text-eco-text leading-relaxed">
            {recycler.description}
          </p>
        </div>

        {/* Operational Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-eco-bg/60 border border-eco-border">
            <span className="text-xs text-eco-muted block">Completed Diversions</span>
            <span className="text-2xl font-bold text-eco-primary mt-1 block">
              {recycler.stats?.totalCompleted || 0}
            </span>
            <span className="text-[11px] text-eco-muted">Verified recycled requests</span>
          </div>
          <div className="p-4 rounded-2xl bg-eco-bg/60 border border-eco-border">
            <span className="text-xs text-eco-muted block">Total Weight Recycled</span>
            <span className="text-2xl font-bold text-eco-text mt-1 block">
              {recycler.stats?.totalWeightKg || 0} <span className="text-sm font-normal text-eco-muted">kg</span>
            </span>
            <span className="text-[11px] text-eco-muted">Physically recorded at scales</span>
          </div>
          <div className="p-4 rounded-2xl bg-eco-bg/60 border border-eco-border">
            <span className="text-xs text-eco-muted block">Service Capabilities</span>
            <div className="mt-2 flex flex-col gap-1 text-xs text-eco-text font-medium">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-eco-primary" />
                {Boolean(recycler.supports_pickup) ? 'Doorstep Pickup Available' : 'No Pickup Service'}
              </span>
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-eco-secondary" />
                {Boolean(recycler.supports_dropoff) ? 'Facility Drop-Off Welcome' : 'No Drop-Offs'}
              </span>
            </div>
          </div>
        </div>

        {/* Contact & Location */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-eco-border">
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-eco-muted">Contact Information</h4>
            <div className="space-y-2 text-xs text-eco-text">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-eco-primary" />
                <span>{recycler.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-eco-primary" />
                <span>{recycler.email}</span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-eco-muted">Facility Address</h4>
            <p className="flex items-start gap-2 text-xs text-eco-text">
              <MapPin className="w-4 h-4 text-eco-primary mt-0.5 shrink-0" />
              <span>{recycler.address}, {recycler.locality}, {recycler.city} - {recycler.pincode}</span>
            </p>
          </div>
        </div>

        {/* Supported Categories */}
        <div className="space-y-3 pt-4 border-t border-eco-border">
          <h4 className="text-xs font-bold uppercase tracking-wider text-eco-muted">
            Supported Waste Categories
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recycler.supportedCategories?.map((c: any) => (
              <div
                key={c.id}
                className="p-3.5 rounded-2xl bg-eco-bg/50 border border-eco-border flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-eco-tint text-eco-primary flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="text-xs font-semibold text-eco-text">{c.name}</h5>
                  <p className="text-[11px] text-eco-muted mt-0.5">{c.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="pt-6 border-t border-eco-border flex justify-end">
          <Link
            href={`/disposal?recyclerId=${recycler.id}`}
            className="btn-primary text-sm px-6 py-3"
          >
            <span>Proceed to Book Disposal Request</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
