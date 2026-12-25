'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  Globe,
  Leaf,
  Scale,
  CheckCircle2,
  TrendingUp,
  Truck,
  Building2,
  Info,
  Loader2,
  Layers,
} from 'lucide-react';

const COLORS = ['#285B43', '#8DAA91', '#4F46E5', '#D97706', '#0284C7', '#10B981', '#64748B'];

export default function ImpactDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getPlatformImpact()
      .then((res) => setStats(res.platformStats))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Aggregating physical recycling metrics...</p>
      </div>
    );
  }

  const categoryChartData =
    stats?.categoryStats?.map((c: any) => ({
      name: c.category_name,
      recycledWeight: Number(c.total_actual_weight_kg || 0),
      totalItems: Number(c.total_items || 0),
    })) || [];

  const methodData =
    stats?.methodDistribution?.map((m: any) => ({
      name: m.disposal_method === 'pickup' ? 'Doorstep Pickup' : 'Facility Drop-off',
      value: Number(m.count),
    })) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-tint text-xs font-semibold text-eco-primary">
          <Globe className="w-3.5 h-3.5" />
          <span>Transparent Sustainability Ledger</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-eco-text">
          Environmental Impact Analytics
        </h1>
        <p className="text-sm text-eco-muted leading-relaxed">
          Tracking electronic waste diversion, secondary raw materials recovery, and lifecycle accountability across Bengaluru urban districts.
        </p>
      </div>

      {/* Top Physical Metrics Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <div className="card-eco p-6">
          <span className="text-xs text-eco-muted font-semibold uppercase tracking-wider block">
            Physical Recycled
          </span>
          <span className="text-3xl sm:text-4xl font-bold text-eco-text mt-2 block">
            {stats?.totalActualWeightKg || '0.00'} <span className="text-base font-normal text-eco-muted">kg</span>
          </span>
          <span className="text-[11px] text-eco-muted mt-1 block">Physically verified at facility</span>
        </div>

        <div className="card-eco p-6">
          <span className="text-xs text-eco-muted font-semibold uppercase tracking-wider block">
            Completed Diversions
          </span>
          <span className="text-3xl sm:text-4xl font-bold text-eco-primary mt-2 block">
            {stats?.itemsFullyRecycled || 0}
          </span>
          <span className="text-[11px] text-eco-muted mt-1 block">Full lifecycle verified</span>
        </div>

        <div className="card-eco p-6">
          <span className="text-xs text-eco-muted font-semibold uppercase tracking-wider block">
            Estimated CO₂e Avoided
          </span>
          <span className="text-3xl sm:text-4xl font-bold text-emerald-700 mt-2 block">
            {stats?.estimatedEnvironmentalBenefits?.estimatedCo2AvoidedKg || '0.00'} <span className="text-base font-normal text-eco-muted">kg</span>
          </span>
          <span className="text-[11px] text-eco-muted mt-1 block">EPA WARM e-waste factor</span>
        </div>

        <div className="card-eco p-6">
          <span className="text-xs text-eco-muted font-semibold uppercase tracking-wider block">
            Recovered Minerals
          </span>
          <span className="text-3xl sm:text-4xl font-bold text-indigo-700 mt-2 block">
            {stats?.estimatedEnvironmentalBenefits?.estimatedRecoveredMetalsKg || '0.00'} <span className="text-base font-normal text-eco-muted">kg</span>
          </span>
          <span className="text-[11px] text-eco-muted mt-1 block">Copper, Al, trace gold/silver</span>
        </div>
      </div>

      {/* Separate Pipeline Distinction (Submitted vs Collected vs Received vs Processed/Completed) */}
      <div className="bg-white rounded-3xl border border-eco-border p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-eco-primary" />
            <h3 className="text-base font-bold text-eco-text">
              Material Flow & Accountability Pipeline
            </h3>
          </div>
          <p className="text-xs text-eco-muted">
            The platform strictly maintains separate metrics across each phase of custody. Submitting an item never automatically counts as completed recycling.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-eco-bg/70 border border-eco-border text-center">
            <span className="text-xs text-eco-muted block font-medium">1. Waste Submitted</span>
            <span className="text-2xl font-bold text-eco-text mt-1 block">
              {stats?.totalSubmissions || 0}
            </span>
            <span className="text-[10px] text-eco-muted">Citizen declarations</span>
          </div>

          <div className="p-4 rounded-2xl bg-eco-bg/70 border border-eco-border text-center">
            <span className="text-xs text-eco-muted block font-medium">2. Items Collected</span>
            <span className="text-2xl font-bold text-purple-700 mt-1 block">
              {stats?.itemsCollected || 0}
            </span>
            <span className="text-[10px] text-eco-muted">Picked up or in transit</span>
          </div>

          <div className="p-4 rounded-2xl bg-eco-bg/70 border border-eco-border text-center">
            <span className="text-xs text-eco-muted block font-medium">3. Items Received</span>
            <span className="text-2xl font-bold text-teal-700 mt-1 block">
              {stats?.itemsReceived || 0}
            </span>
            <span className="text-[10px] text-eco-muted">Secured at partner facility</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
            <span className="text-xs text-emerald-800 block font-medium">4. Physically Recycled</span>
            <span className="text-2xl font-bold text-emerald-700 mt-1 block">
              {stats?.itemsFullyRecycled || 0}
            </span>
            <span className="text-[10px] text-emerald-700">Weighed & processed</span>
          </div>
        </div>
      </div>

      {/* Visual Charts Grid (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Category-wise Weight Distribution (Bar Chart - 7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-eco-border p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-eco-text">
                Category-wise Physical Weight (kg)
              </h3>
              <p className="text-xs text-eco-muted">Actual weighed mass processed per electronic category</p>
            </div>
            <Scale className="w-4 h-4 text-eco-primary" />
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E8E2" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#737B75' }}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 10, fill: '#737B75' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    borderColor: '#E4E8E2',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="recycledWeight" name="Weight (kg)" fill="#285B43" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pickup vs Drop-off Distribution (Pie Chart - 5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-eco-border p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-eco-text">Disposal Method Ratio</h3>
              <p className="text-xs text-eco-muted">Doorstep pickup vs collection kiosk drop-off</p>
            </div>
            <Truck className="w-4 h-4 text-eco-primary" />
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {methodData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={methodData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {methodData.map((_item: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      borderColor: '#E4E8E2',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-xs text-eco-muted">No method data recorded yet</span>
            )}
          </div>

          <div className="flex items-center justify-center gap-6 text-xs text-eco-muted pt-2 border-t border-eco-border">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-eco-primary" /> Doorstep Pickup
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-eco-secondary" /> Facility Drop-off
            </span>
          </div>
        </div>
      </div>

      {/* SDG Alignment & Scientific Calculation Basis Card */}
      <div className="rounded-3xl bg-white border border-eco-border p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-eco-primary" />
          <h3 className="text-base font-bold text-eco-text">
            Calculation Methodology & Assumptions
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-eco-muted leading-relaxed">
          <div className="p-4 rounded-2xl bg-eco-bg border border-eco-border space-y-2">
            <h4 className="font-semibold text-eco-text">CO₂ Equivalent Offset Model</h4>
            <p>
              Calculated using the US Environmental Protection Agency (EPA) Waste Reduction Model (WARM) e-waste baseline factor. Each kilogram of electronic waste diverted from landfill or open combustion avoids an estimated <strong>1.44 kg CO₂e</strong> of primary manufacturing emissions.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-eco-bg border border-eco-border space-y-2">
            <h4 className="font-semibold text-eco-text">Resource Recovery Benchmark</h4>
            <p>
              Based on the UNEP Global E-waste Monitor average composition figures. Printed circuit boards, connectors, and chassis yield an estimated <strong>22% secondary metals</strong> (copper, aluminum, nickel, and micro-traces of gold) when processed hydrometallurgically.
            </p>
          </div>
        </div>

        <p className="text-[11px] text-eco-muted italic border-t border-eco-border pt-3">
          {stats?.estimatedEnvironmentalBenefits?.calculationBasis}
        </p>
      </div>
    </div>
  );
}
