'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import {
  Search,
  Filter,
  MapPin,
  Truck,
  Building2,
  ArrowRight,
  Shield,
  Layers,
  Phone,
  Mail,
  Loader2,
} from 'lucide-react';

const BENGALURU_LOCALITIES = [
  'All Localities',
  'Indiranagar',
  'Jayanagar',
  'Whitefield',
  'Vijayanagar',
  'Malleshwaram',
  'Electronic City',
];

const RECYCLER_TYPES = [
  'All Types',
  'Authorized recycling company',
  'Local collection centre',
  'Electronic repair and refurbishment',
  'NGO & e-waste drive',
];

export default function RecyclersPage() {
  const [recyclers, setRecyclers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All Types');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedLocality, setSelectedLocality] = useState('All Localities');
  const [pickupFilter, setPickupFilter] = useState(false);
  const [dropoffFilter, setDropoffFilter] = useState(false);
  const [sortOption, setSortOption] = useState('name');

  useEffect(() => {
    api.getCategories().then((res) => setCategories(res.categories || []));
  }, []);

  const fetchRecyclers = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { sort: sortOption };
      if (searchQuery.trim()) params.q = searchQuery.trim();
      if (selectedType !== 'All Types') params.type = selectedType;
      if (selectedCategory !== 'All Categories') params.category = selectedCategory;
      if (selectedLocality !== 'All Localities') params.locality = selectedLocality;
      if (pickupFilter) params.pickup = 'true';
      if (dropoffFilter) params.dropoff = 'true';

      const res = await api.getRecyclers(params);
      setRecyclers(res.recyclers || []);
    } catch (err) {
      console.error('Failed to load recyclers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecyclers();
  }, [selectedType, selectedCategory, selectedLocality, pickupFilter, dropoffFilter, sortOption]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRecyclers();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-tint text-xs font-semibold text-eco-primary">
          <Building2 className="w-3.5 h-3.5" />
          <span>Verified Local Ecosystem</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-eco-text">
          Electronic Waste Recycler Directory
        </h1>
        <p className="text-sm text-eco-muted leading-relaxed">
          Connect with authorized dismantlers, repair collectives, and neighborhood collection hubs across Bengaluru.
        </p>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-white rounded-3xl border border-eco-border p-6 shadow-subtle space-y-4">
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-eco-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by facility name, description, or keyword..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-eco-border bg-eco-bg/40 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
            />
          </div>
          <button type="submit" className="btn-primary text-xs px-5 py-2.5">
            Search
          </button>
        </form>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-eco-border/80">
          {/* Recycler Type */}
          <div>
            <label className="block text-[11px] font-semibold text-eco-muted mb-1">Recycler Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-eco-border bg-eco-bg/30 text-xs text-eco-text focus:outline-none"
            >
              {RECYCLER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Waste Category */}
          <div>
            <label className="block text-[11px] font-semibold text-eco-muted mb-1">Waste Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-eco-border bg-eco-bg/30 text-xs text-eco-text focus:outline-none"
            >
              <option value="All Categories">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Locality */}
          <div>
            <label className="block text-[11px] font-semibold text-eco-muted mb-1">Locality (Bengaluru)</label>
            <select
              value={selectedLocality}
              onChange={(e) => setSelectedLocality(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-eco-border bg-eco-bg/30 text-xs text-eco-text focus:outline-none"
            >
              {BENGALURU_LOCALITIES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[11px] font-semibold text-eco-muted mb-1">Sort Results</label>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-eco-border bg-eco-bg/30 text-xs text-eco-text focus:outline-none"
            >
              <option value="name">Name (A-Z)</option>
              <option value="locality">Locality</option>
              <option value="type">Recycler Type</option>
            </select>
          </div>
        </div>

        {/* Checkbox Toggles for Pickup & Dropoff */}
        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
          <label className="flex items-center gap-2 cursor-pointer text-eco-text font-medium">
            <input
              type="checkbox"
              checked={pickupFilter}
              onChange={(e) => setPickupFilter(e.target.checked)}
              className="rounded text-eco-primary focus:ring-eco-primary"
            />
            <Truck className="w-3.5 h-3.5 text-eco-primary" /> Doorstep Pickup Available
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-eco-text font-medium">
            <input
              type="checkbox"
              checked={dropoffFilter}
              onChange={(e) => setDropoffFilter(e.target.checked)}
              className="rounded text-eco-primary focus:ring-eco-primary"
            />
            <Building2 className="w-3.5 h-3.5 text-eco-secondary" /> Facility Drop-Off Supported
          </label>
        </div>
      </div>

      {/* Recyclers Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-eco-primary" />
          <p className="text-xs text-eco-muted">Loading recycling facilities from database...</p>
        </div>
      ) : recyclers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-eco-border p-12 text-center space-y-3">
          <Building2 className="w-12 h-12 text-eco-muted mx-auto" />
          <h3 className="text-base font-semibold text-eco-text">No Recyclers Match Filters</h3>
          <p className="text-xs text-eco-muted max-w-sm mx-auto">
            Try resetting your locality or waste category filter to discover more community partners.
          </p>
          <button
            onClick={() => {
              setSelectedType('All Types');
              setSelectedCategory('All Categories');
              setSelectedLocality('All Localities');
              setPickupFilter(false);
              setDropoffFilter(false);
              setSearchQuery('');
            }}
            className="btn-secondary text-xs px-4 py-2 mt-2"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recyclers.map((r) => (
            <div
              key={r.id}
              className="card-eco flex flex-col justify-between hover:border-eco-primary/30 hover:shadow-card transition-all"
            >
              <div className="space-y-4">
                {/* Header Tag Bar */}
                <div className="flex items-center justify-between gap-2">
                  <span className="badge-tag bg-eco-tint text-eco-primary text-[11px] font-medium">
                    {r.recycler_type}
                  </span>
                  <span className="badge-tag bg-neutral-100 text-neutral-600 border border-neutral-200 text-[10px]">
                    {r.account_status}
                  </span>
                </div>

                {/* Business Title */}
                <div>
                  <h3 className="text-base font-semibold text-eco-text leading-snug">
                    {r.business_name}
                  </h3>
                  <p className="text-xs text-eco-muted mt-0.5">
                    Contact: {r.contact_person}
                  </p>
                </div>

                {/* Description */}
                <p className="text-xs text-eco-muted line-clamp-3 leading-relaxed">
                  {r.description}
                </p>

                {/* Address & Locality */}
                <div className="p-2.5 rounded-xl bg-eco-bg/70 border border-eco-border text-xs text-eco-muted space-y-1">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-eco-primary mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{r.address}, {r.locality}, {r.city} - {r.pincode}</span>
                  </div>
                </div>

                {/* Supported Categories Pills */}
                {r.supportedCategories?.length > 0 && (
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-eco-muted block mb-1.5">
                      Accepted Categories:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {r.supportedCategories.map((c: any) => (
                        <span
                          key={c.id}
                          className="px-2 py-0.5 rounded-md bg-eco-bg text-[10px] font-medium text-eco-text border border-eco-border"
                        >
                          {c.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="mt-6 pt-4 border-t border-eco-border/80 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-eco-muted">
                  {Boolean(r.supports_pickup) && (
                    <span className="flex items-center gap-1 text-[11px]" title="Supports Doorstep Pickup">
                      <Truck className="w-3.5 h-3.5 text-eco-primary" /> Pickup
                    </span>
                  )}
                  {Boolean(r.supports_dropoff) && (
                    <span className="flex items-center gap-1 text-[11px]" title="Supports Facility Drop-off">
                      <Building2 className="w-3.5 h-3.5 text-eco-secondary" /> Drop-off
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/disposal?recyclerId=${r.id}`}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    Select
                  </Link>
                  <Link
                    href={`/recyclers/${r.id}`}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
