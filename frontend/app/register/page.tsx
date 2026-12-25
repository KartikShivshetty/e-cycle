'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  validateUserRegistration,
  validateRecyclerRegistration,
  FieldErrors,
} from '@/lib/validation';
import { Recycle, ArrowRight, Building2, User, AlertCircle, Loader2 } from 'lucide-react';

const BENGALURU_LOCALITIES = [
  'Indiranagar',
  'Jayanagar',
  'Whitefield',
  'Vijayanagar',
  'Malleshwaram',
  'Electronic City',
  'Koramangala',
  'HSR Layout',
  'BTM Layout',
  'Rajajinagar',
  'Hebbal',
  'Marathahalli',
];

const RECYCLER_TYPES = [
  'Authorized recycling company',
  'Local collection centre',
  'Electronic repair and refurbishment',
  'NGO & e-waste drive',
];

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState<'user' | 'recycler'>('user');

  // User form state
  const [userForm, setUserForm] = useState({
    username: '',
    password: '',
    fullName: '',
    phone: '',
    email: '',
    address: '',
    locality: 'Indiranagar',
    pincode: '560038',
  });

  // Recycler form state
  const [recyclerForm, setRecyclerForm] = useState({
    username: '',
    password: '',
    businessName: '',
    contactPerson: '',
    phone: '',
    email: '',
    recyclerType: 'Local collection centre',
    description: '',
    address: '',
    locality: 'Whitefield',
    pincode: '560066',
    supportsPickup: true,
    supportsDropoff: true,
    supportedCategoryIds: [1, 2, 4],
  });

  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    api.getCategories().then((res) => setCategories(res.categories || []));
  }, []);

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs = validateUserRegistration(userForm);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);

    try {
      const res = await api.registerUser(userForm);
      if (res.success && res.user) {
        login(res.user);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to register.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecyclerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs = validateRecyclerRegistration(recyclerForm);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);

    try {
      const res = await api.registerRecycler(recyclerForm);
      if (res.success && res.user) {
        login(res.user);
        router.push('/recycler-dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to register recycler.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] py-12 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto">
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-eco-tint text-eco-primary mb-2">
          <Recycle className="w-6 h-6" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-eco-text">
          Join E-Cycle
        </h2>
        <p className="text-xs text-eco-muted">
          Create an account to begin responsible disposal or register as a recycling partner.
        </p>

        {/* Tab Toggle */}
        <div className="inline-flex p-1 rounded-xl bg-white border border-eco-border shadow-subtle mt-4">
          <button
            onClick={() => {
              setActiveTab('user');
              setFieldErrors({});
              setError(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'user'
                ? 'bg-eco-primary text-white shadow-subtle'
                : 'text-eco-muted hover:text-eco-text'
            }`}
          >
            <User className="w-4 h-4" />
            Citizen / Household
          </button>
          <button
            onClick={() => {
              setActiveTab('recycler');
              setFieldErrors({});
              setError(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'recycler'
                ? 'bg-eco-primary text-white shadow-subtle'
                : 'text-eco-muted hover:text-eco-text'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Recycler / Facility
          </button>
        </div>
      </div>

      <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-eco-border shadow-subtle">
        {error && (
          <div className="p-3.5 mb-6 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* User Registration Form */}
        {activeTab === 'user' ? (
          <form onSubmit={handleUserSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Full Name *</label>
                <input
                  type="text"
                  value={userForm.fullName}
                  onChange={(e) => {
                    setUserForm({ ...userForm, fullName: e.target.value });
                    if (fieldErrors.fullName) setFieldErrors({ ...fieldErrors, fullName: '' });
                  }}
                  placeholder="e.g. Ananya Rao"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.fullName ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.fullName && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.fullName}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Username *</label>
                <input
                  type="text"
                  value={userForm.username}
                  onChange={(e) => {
                    setUserForm({ ...userForm, username: e.target.value });
                    if (fieldErrors.username) setFieldErrors({ ...fieldErrors, username: '' });
                  }}
                  placeholder="e.g. ananya_blr"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.username ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.username && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.username}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Password *</label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) => {
                    setUserForm({ ...userForm, password: e.target.value });
                    if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                  }}
                  placeholder="Minimum 6 characters"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.password ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.password && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.password}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Phone Number *</label>
                <input
                  type="tel"
                  value={userForm.phone}
                  onChange={(e) => {
                    setUserForm({ ...userForm, phone: e.target.value });
                    if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: '' });
                  }}
                  placeholder="+91 98765 43210"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.phone ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.phone && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">Email (Optional)</label>
              <input
                type="email"
                value={userForm.email}
                onChange={(e) => {
                  setUserForm({ ...userForm, email: e.target.value });
                  if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
                }}
                placeholder="name@example.in"
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                  fieldErrors.email ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                }`}
              />
              {fieldErrors.email && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">Address *</label>
              <input
                type="text"
                value={userForm.address}
                onChange={(e) => {
                  setUserForm({ ...userForm, address: e.target.value });
                  if (fieldErrors.address) setFieldErrors({ ...fieldErrors, address: '' });
                }}
                placeholder="Flat / House No., Street, Building"
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                  fieldErrors.address ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                }`}
              />
              {fieldErrors.address && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.address}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Bengaluru Locality *</label>
                <select
                  value={userForm.locality}
                  onChange={(e) => setUserForm({ ...userForm, locality: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                >
                  {BENGALURU_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">PIN Code *</label>
                <input
                  type="text"
                  maxLength={6}
                  value={userForm.pincode}
                  onChange={(e) => {
                    setUserForm({ ...userForm, pincode: e.target.value });
                    if (fieldErrors.pincode) setFieldErrors({ ...fieldErrors, pincode: '' });
                  }}
                  placeholder="560038"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.pincode ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.pincode && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.pincode}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-sm mt-4 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Citizen Account'}
            </button>
          </form>
        ) : (
          /* Recycler Registration Form */
          <form onSubmit={handleRecyclerSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Business Name *</label>
                <input
                  type="text"
                  value={recyclerForm.businessName}
                  onChange={(e) => {
                    setRecyclerForm({ ...recyclerForm, businessName: e.target.value });
                    if (fieldErrors.businessName) setFieldErrors({ ...fieldErrors, businessName: '' });
                  }}
                  placeholder="e.g. GreenCycle Solutions"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.businessName ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.businessName && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.businessName}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Username *</label>
                <input
                  type="text"
                  value={recyclerForm.username}
                  onChange={(e) => {
                    setRecyclerForm({ ...recyclerForm, username: e.target.value });
                    if (fieldErrors.username) setFieldErrors({ ...fieldErrors, username: '' });
                  }}
                  placeholder="e.g. greencycle_blr"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.username ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.username && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.username}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Password *</label>
                <input
                  type="password"
                  value={recyclerForm.password}
                  onChange={(e) => {
                    setRecyclerForm({ ...recyclerForm, password: e.target.value });
                    if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                  }}
                  placeholder="Minimum 6 characters"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.password ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.password && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.password}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Contact Person *</label>
                <input
                  type="text"
                  value={recyclerForm.contactPerson}
                  onChange={(e) => {
                    setRecyclerForm({ ...recyclerForm, contactPerson: e.target.value });
                    if (fieldErrors.contactPerson) setFieldErrors({ ...fieldErrors, contactPerson: '' });
                  }}
                  placeholder="e.g. Suresh Kumar"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.contactPerson ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.contactPerson && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.contactPerson}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Business Email *</label>
                <input
                  type="email"
                  value={recyclerForm.email}
                  onChange={(e) => {
                    setRecyclerForm({ ...recyclerForm, email: e.target.value });
                    if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
                  }}
                  placeholder="contact@greencycle.in"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.email ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.email && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.email}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Phone Number *</label>
                <input
                  type="tel"
                  value={recyclerForm.phone}
                  onChange={(e) => {
                    setRecyclerForm({ ...recyclerForm, phone: e.target.value });
                    if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: '' });
                  }}
                  placeholder="+91 80 2345 6789"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.phone ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.phone && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">Recycler Type *</label>
              <select
                value={recyclerForm.recyclerType}
                onChange={(e) => setRecyclerForm({ ...recyclerForm, recyclerType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
              >
                {RECYCLER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">Facility Description *</label>
              <textarea
                rows={2}
                value={recyclerForm.description}
                onChange={(e) => {
                  setRecyclerForm({ ...recyclerForm, description: e.target.value });
                  if (fieldErrors.description) setFieldErrors({ ...fieldErrors, description: '' });
                }}
                placeholder="Describe your facility, component salvaging capabilities, or collection logistics..."
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                  fieldErrors.description ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                }`}
              />
              {fieldErrors.description && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.description}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">Facility Address *</label>
              <input
                type="text"
                value={recyclerForm.address}
                onChange={(e) => {
                  setRecyclerForm({ ...recyclerForm, address: e.target.value });
                  if (fieldErrors.address) setFieldErrors({ ...fieldErrors, address: '' });
                }}
                placeholder="Plot/Door No., Industrial Area, Street"
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                  fieldErrors.address ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                }`}
              />
              {fieldErrors.address && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.address}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">Locality *</label>
                <select
                  value={recyclerForm.locality}
                  onChange={(e) => setRecyclerForm({ ...recyclerForm, locality: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                >
                  {BENGALURU_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">PIN Code *</label>
                <input
                  type="text"
                  maxLength={6}
                  value={recyclerForm.pincode}
                  onChange={(e) => {
                    setRecyclerForm({ ...recyclerForm, pincode: e.target.value });
                    if (fieldErrors.pincode) setFieldErrors({ ...fieldErrors, pincode: '' });
                  }}
                  placeholder="560066"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.pincode ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.pincode && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.pincode}</p>}
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-semibold text-eco-text mb-2">Supported Categories *</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {categories.map((c) => (
                  <label key={c.id} className="flex items-center gap-2 p-2 rounded-lg bg-eco-bg border border-eco-border cursor-pointer">
                    <input
                      type="checkbox"
                      checked={recyclerForm.supportedCategoryIds.includes(c.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setRecyclerForm({
                            ...recyclerForm,
                            supportedCategoryIds: [...recyclerForm.supportedCategoryIds, c.id],
                          });
                        } else {
                          setRecyclerForm({
                            ...recyclerForm,
                            supportedCategoryIds: recyclerForm.supportedCategoryIds.filter((id) => id !== c.id),
                          });
                        }
                        if (fieldErrors.supportedCategoryIds) {
                          setFieldErrors({ ...fieldErrors, supportedCategoryIds: '' });
                        }
                      }}
                      className="rounded text-eco-primary focus:ring-eco-primary"
                    />
                    <span className="text-eco-text font-medium text-[11px]">{c.name}</span>
                  </label>
                ))}
              </div>
              {fieldErrors.supportedCategoryIds && (
                <p className="text-[11px] text-red-600 mt-1">{fieldErrors.supportedCategoryIds}</p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-eco-bg border border-eco-border text-[11px] text-eco-muted">
              Note: Account will be listed with transparent status &quot;Registered Recycler&quot; pending formal compliance audits.
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-sm mt-4 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Register Recycler Profile'}
            </button>
          </form>
        )}

        <div className="text-center pt-6 text-xs text-eco-muted border-t border-eco-border/80 mt-6">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-eco-primary hover:underline">
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}
