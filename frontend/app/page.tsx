'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import {
  Sparkles,
  ArrowRight,
  Laptop,
  Smartphone,
  BatteryCharging,
  Headphones,
  Tv,
  Refrigerator,
  Cpu,
  Shield,
  Truck,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  ExternalLink,
} from 'lucide-react';

// Icon mapper for categories
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Laptop: <Laptop className="w-6 h-6 text-eco-primary" />,
  Smartphone: <Smartphone className="w-6 h-6 text-eco-primary" />,
  BatteryCharging: <BatteryCharging className="w-6 h-6 text-amber-600" />,
  Headphones: <Headphones className="w-6 h-6 text-eco-primary" />,
  Tv: <Tv className="w-6 h-6 text-eco-primary" />,
  Refrigerator: <Refrigerator className="w-6 h-6 text-eco-primary" />,
  Cpu: <Cpu className="w-6 h-6 text-emerald-600" />,
};

export default function LandingPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [recyclers, setRecyclers] = useState<any[]>([]);
  const [impactStats, setImpactStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [catsRes, recRes, impactRes] = await Promise.all([
          api.getCategories(),
          api.getRecyclers({ sort: 'name' }),
          api.getPlatformImpact(),
        ]);
        setCategories(catsRes.categories || []);
        setRecyclers((recRes.recyclers || []).slice(0, 3)); // Featured 3
        setImpactStats(impactRes.platformStats || null);
      } catch (err) {
        console.error('Failed to load landing page data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-24 pb-12">
      {/* 1. Hero Section (Apple-inspired Eco Minimal) */}
      <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-100/50 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* SDG Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-eco-tint border border-eco-border text-xs font-medium text-eco-primary">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>Aligned with UN SDG 11 & SDG 12 — Bengaluru Pilot</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-eco-text max-w-4xl mx-auto leading-[1.12]">
            Give your old electronics a <span className="text-eco-primary underline decoration-eco-secondary/50 decoration-wavy">better tomorrow</span>.
          </h1>

          {/* Supporting Text */}
          <p className="text-lg sm:text-xl text-eco-muted max-w-2xl mx-auto leading-relaxed font-normal">
            Identify electronic waste, discover responsible disposal options, and connect with local recycling partners — all in one place.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link href="/classify" className="btn-primary w-full sm:w-auto text-base px-6 py-3.5 group">
              <span>Classify E-Waste</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link href="/recyclers" className="btn-secondary w-full sm:w-auto text-base px-6 py-3.5">
              <span>Find Recyclers</span>
            </Link>
          </div>

          {/* Quick Demo Credentials Banner */}
          <div className="pt-6">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 p-2.5 px-4 rounded-2xl bg-white border border-eco-border shadow-subtle text-xs text-eco-muted">
              <span className="font-semibold text-eco-text">Demo Ready:</span>
              <span>Citizen: <code className="bg-eco-tint px-1.5 py-0.5 rounded text-eco-primary font-mono">arjun_sharma</code></span>
              <span>•</span>
              <span>Recycler: <code className="bg-eco-tint px-1.5 py-0.5 rounded text-eco-primary font-mono">eco_recyclers_blr</code></span>
              <span>•</span>
              <span>Admin: <code className="bg-eco-tint px-1.5 py-0.5 rounded text-eco-primary font-mono">admin_priya</code></span>
              <span className="text-[11px] text-eco-muted">(Pass: <code className="font-mono">Password123!</code>)</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Live Platform Metrics (Real Database Records) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-10 rounded-3xl bg-white border border-eco-border shadow-subtle">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-eco-primary mb-1">
              Transparent Community Metrics
            </h3>
            <p className="text-sm text-eco-muted">
              Real-time physical diversion data recorded from verified collection partners.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 rounded-2xl bg-eco-bg/60">
              <span className="text-3xl sm:text-4xl font-bold text-eco-text">
                {impactStats?.totalActualWeightKg || '0.00'} <span className="text-base font-normal text-eco-muted">kg</span>
              </span>
              <p className="text-xs text-eco-muted mt-1 font-medium">Physically Recycled</p>
            </div>
            <div className="p-4 rounded-2xl bg-eco-bg/60">
              <span className="text-3xl sm:text-4xl font-bold text-eco-primary">
                {impactStats?.itemsFullyRecycled || '0'}
              </span>
              <p className="text-xs text-eco-muted mt-1 font-medium">Completed Requests</p>
            </div>
            <div className="p-4 rounded-2xl bg-eco-bg/60">
              <span className="text-3xl sm:text-4xl font-bold text-eco-text">
                {impactStats?.totalRecyclers || '0'}
              </span>
              <p className="text-xs text-eco-muted mt-1 font-medium">Active Partners</p>
            </div>
            <div className="p-4 rounded-2xl bg-eco-bg/60">
              <span className="text-3xl sm:text-4xl font-bold text-emerald-600">
                {impactStats?.estimatedEnvironmentalBenefits?.estimatedCo2AvoidedKg || '0.00'} <span className="text-base font-normal text-eco-muted">kg</span>
              </span>
              <p className="text-xs text-eco-muted mt-1 font-medium">CO₂e Avoided (EPA Est.)</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Supported Waste Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-eco-primary">
            Scope of E-Waste
          </h2>
          <h3 className="text-3xl sm:text-4xl font-bold text-eco-text tracking-tight">
            Comprehensive Electronic Categories
          </h3>
          <p className="text-sm text-eco-muted">
            From everyday peripherals to heavy domestic appliances and sensitive lithium power banks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="card-eco hover:border-eco-primary/40 hover:shadow-card group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-eco-tint flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                {CATEGORY_ICONS[cat.icon] || <Laptop className="w-6 h-6 text-eco-primary" />}
              </div>
              <h4 className="text-base font-semibold text-eco-text group-hover:text-eco-primary transition-colors">
                {cat.name}
              </h4>
              <p className="text-xs text-eco-muted mt-2 leading-relaxed">
                {cat.description}
              </p>
              <div className="mt-4 pt-3 border-t border-eco-border/60 flex items-center justify-between text-xs text-eco-primary font-medium">
                <span>View Guidelines</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. How It Works (4 Clear Steps) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-eco-primary">
            End-To-End Lifecycle
          </h2>
          <h3 className="text-3xl sm:text-4xl font-bold text-eco-text tracking-tight">
            How E-Cycle Works
          </h3>
          <p className="text-sm text-eco-muted">
            A responsible circular pipeline that separates request from verified physical recycling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card-eco relative">
            <span className="text-3xl font-bold text-eco-tint select-none absolute top-4 right-4">01</span>
            <div className="w-10 h-10 rounded-xl bg-eco-tint flex items-center justify-center text-eco-primary mb-4 font-bold">
              1
            </div>
            <h4 className="text-base font-semibold text-eco-text mb-2">Identify & Classify</h4>
            <p className="text-xs text-eco-muted leading-relaxed">
              Upload a photograph and select the waste category. Receive tailored safety guidance for battery and data precautions.
            </p>
          </div>

          <div className="card-eco relative">
            <span className="text-3xl font-bold text-eco-tint select-none absolute top-4 right-4">02</span>
            <div className="w-10 h-10 rounded-xl bg-eco-tint flex items-center justify-center text-eco-primary mb-4 font-bold">
              2
            </div>
            <h4 className="text-base font-semibold text-eco-text mb-2">Discover Recyclers</h4>
            <p className="text-xs text-eco-muted leading-relaxed">
              Search neighbourhood collection centres, authorized dismantlers, and refurbishers across Bengaluru localities.
            </p>
          </div>

          <div className="card-eco relative">
            <span className="text-3xl font-bold text-eco-tint select-none absolute top-4 right-4">03</span>
            <div className="w-10 h-10 rounded-xl bg-eco-tint flex items-center justify-center text-eco-primary mb-4 font-bold">
              3
            </div>
            <h4 className="text-base font-semibold text-eco-text mb-2">Schedule Pickup / Drop-off</h4>
            <p className="text-xs text-eco-muted leading-relaxed">
              Submit your request with convenient date and time slots. The assigned recycler accepts and schedules logistics.
            </p>
          </div>

          <div className="card-eco relative">
            <span className="text-3xl font-bold text-eco-tint select-none absolute top-4 right-4">04</span>
            <div className="w-10 h-10 rounded-xl bg-eco-tint flex items-center justify-center text-eco-primary mb-4 font-bold">
              4
            </div>
            <h4 className="text-base font-semibold text-eco-text mb-2">Weigh, Recycle & Earn</h4>
            <p className="text-xs text-eco-muted leading-relaxed">
              Recycler logs verified weight upon processing. You earn 50 EcoPoints and unlock sustainability badges.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Featured Recyclers Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-eco-primary">
              Local Network
            </h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-eco-text tracking-tight">
              Community Recycling Partners
            </h3>
          </div>
          <Link href="/recyclers" className="btn-secondary text-xs sm:text-sm self-start sm:self-auto">
            <span>Explore All Recyclers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recyclers.map((r) => (
            <div key={r.id} className="card-eco flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="badge-tag bg-eco-tint text-eco-primary font-medium text-[11px]">
                    {r.recycler_type}
                  </span>
                  <span className="badge-tag bg-neutral-100 text-neutral-600 border border-neutral-200 text-[10px]">
                    {r.account_status}
                  </span>
                </div>

                <h4 className="text-base font-semibold text-eco-text">
                  {r.business_name}
                </h4>

                <p className="text-xs text-eco-muted line-clamp-2 leading-relaxed">
                  {r.description}
                </p>

                <div className="flex items-center gap-1.5 text-xs text-eco-muted pt-1">
                  <MapPin className="w-3.5 h-3.5 text-eco-primary shrink-0" />
                  <span className="truncate">{r.locality}, {r.city} ({r.pincode})</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-eco-border/80 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-eco-muted">
                  {Boolean(r.supports_pickup) && (
                    <span className="flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-eco-primary" /> Pickup
                    </span>
                  )}
                  {Boolean(r.supports_dropoff) && (
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-eco-secondary" /> Drop-off
                    </span>
                  )}
                </div>
                <Link
                  href={`/recyclers/${r.id}`}
                  className="text-xs font-semibold text-eco-primary hover:underline"
                >
                  View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. SDG Alignment Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-eco-surface border border-eco-border p-8 sm:p-12 shadow-subtle space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-eco-primary">
              Global Impact Commitment
            </h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-eco-text tracking-tight">
              Aligned with Sustainable Development Goals
            </h3>
            <p className="text-sm text-eco-muted">
              E-Cycle addresses key targets of SDG 11 and SDG 12 through accountable municipal electronic waste stewardship.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 rounded-2xl bg-eco-bg border border-eco-border space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm">
                  11
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-eco-text">SDG 11: Sustainable Cities & Communities</h4>
                  <p className="text-xs text-eco-muted">Target 11.6 — Municipal waste management</p>
                </div>
              </div>
              <p className="text-xs text-eco-muted leading-relaxed">
                By facilitating doorstep pickups and neighbourhood kiosks, E-Cycle prevents toxic open burning, lead contamination in stormwater drains, and unplanned dumping in urban landfill sites.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-eco-bg border border-eco-border space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                  12
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-eco-text">SDG 12: Responsible Consumption & Production</h4>
                  <p className="text-xs text-eco-muted">Target 12.4 & 12.5 — Environmentally sound chemicals management</p>
                </div>
              </div>
              <p className="text-xs text-eco-muted leading-relaxed">
                Encourages circular electronics by routing repairable hardware to refurbishers and channeling unrecoverable components to high-yield metallurgical dismantlers for precious copper, gold, and aluminum recovery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Call To Action Footer Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h3 className="text-3xl font-bold text-eco-text tracking-tight">
          Ready to dispose of your e-waste responsibly?
        </h3>
        <p className="text-sm text-eco-muted max-w-xl mx-auto">
          Start by submitting your item details and receiving immediate precautionary disposal advice.
        </p>
        <Link href="/classify" className="btn-primary text-base px-8 py-3.5">
          Classify Your Waste Now
        </Link>
      </section>
    </div>
  );
}
