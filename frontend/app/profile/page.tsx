'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  validateUserProfile,
  validateRecyclerProfile,
  FieldErrors,
} from '@/lib/validation';
import {
  User as UserIcon,
  Building2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
} from 'lucide-react';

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

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [categories, setCategories] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const [userForm, setUserForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    locality: 'Indiranagar',
    pincode: '560038',
  });

  const [recyclerForm, setRecyclerForm] = useState({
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
    supportedCategoryIds: [] as number[],
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role === 'user' && user.profile) {
      setUserForm({
        fullName: user.profile.full_name || '',
        phone: user.profile.phone || '',
        email: user.profile.email || '',
        address: user.profile.address || '',
        locality: user.profile.locality || 'Indiranagar',
        pincode: user.profile.pincode || '560038',
      });
    } else if (user.role === 'recycler' && user.profile) {
      setRecyclerForm({
        businessName: user.profile.business_name || '',
        contactPerson: user.profile.contact_person || '',
        phone: user.profile.phone || '',
        email: user.profile.email || '',
        recyclerType: user.profile.recycler_type || 'Local collection centre',
        description: user.profile.description || '',
        address: user.profile.address || '',
        locality: user.profile.locality || 'Whitefield',
        pincode: user.profile.pincode || '560066',
        supportsPickup: Boolean(user.profile.supports_pickup),
        supportsDropoff: Boolean(user.profile.supports_dropoff),
        supportedCategoryIds: user.profile.supportedCategoryIds || [],
      });
      api.getCategories().then((res) => setCategories(res.categories || []));
    }
  }, [user, authLoading]);

  const handleUserSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const errs = validateUserProfile(userForm);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await api.updateProfile(userForm);
      await refreshUser();
      setSuccessMsg('Your profile has been updated.');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleRecyclerSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const errs = validateRecyclerProfile(recyclerForm);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await api.updateProfile(recyclerForm);
      await refreshUser();
      setSuccessMsg('Facility profile and supported categories updated.');
    } catch (err: any) {
      setError(err.message || 'Failed to update facility profile.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading profile settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-tint text-xs font-semibold text-eco-primary">
          {user.role === 'recycler' ? <Building2 className="w-3.5 h-3.5" /> : <UserIcon className="w-3.5 h-3.5" />}
          <span>{user.role === 'recycler' ? 'Recycler Facility Settings' : 'Citizen Profile Settings'}</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-eco-text">
          Manage Your Profile
        </h1>
        <p className="text-xs text-eco-muted">
          Signed in as <span className="font-mono font-semibold text-eco-text">@{user.username}</span> ({user.role})
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-eco-border p-6 sm:p-8 shadow-subtle space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {user.role === 'admin' ? (
          <p className="text-xs text-eco-muted">
            Administrator accounts are managed via system seed configuration.
          </p>
        ) : user.role === 'user' ? (
          <form onSubmit={handleUserSave} noValidate className="space-y-4">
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
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.fullName ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.fullName && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.fullName}</p>}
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none"
                >
                  {BENGALURU_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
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
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.pincode ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.pincode && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.pincode}</p>}
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full py-3 text-xs sm:text-sm">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleRecyclerSave} noValidate className="space-y-4">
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
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.businessName ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.businessName && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.businessName}</p>}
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none"
              >
                {RECYCLER_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">Facility Description *</label>
              <textarea
                rows={3}
                value={recyclerForm.description}
                onChange={(e) => {
                  setRecyclerForm({ ...recyclerForm, description: e.target.value });
                  if (fieldErrors.description) setFieldErrors({ ...fieldErrors, description: '' });
                }}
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none"
                >
                  {BENGALURU_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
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
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.pincode ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.pincode && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.pincode}</p>}
              </div>
            </div>

            <div className="flex items-center gap-6 pt-1 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recyclerForm.supportsPickup}
                  onChange={(e) => setRecyclerForm({ ...recyclerForm, supportsPickup: e.target.checked })}
                  className="rounded text-eco-primary"
                />
                <span className="font-medium text-eco-text">Supports Doorstep Pickup</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recyclerForm.supportsDropoff}
                  onChange={(e) => setRecyclerForm({ ...recyclerForm, supportsDropoff: e.target.checked })}
                  className="rounded text-eco-primary"
                />
                <span className="font-medium text-eco-text">Supports Facility Drop-off</span>
              </label>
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
                        const next = e.target.checked
                          ? [...recyclerForm.supportedCategoryIds, c.id]
                          : recyclerForm.supportedCategoryIds.filter((id) => id !== c.id);
                        setRecyclerForm({ ...recyclerForm, supportedCategoryIds: next });
                        if (fieldErrors.supportedCategoryIds) setFieldErrors({ ...fieldErrors, supportedCategoryIds: '' });
                      }}
                      className="rounded text-eco-primary"
                    />
                    <span className="text-eco-text font-medium text-[11px]">{c.name}</span>
                  </label>
                ))}
              </div>
              {fieldErrors.supportedCategoryIds && (
                <p className="text-[11px] text-red-600 mt-1">{fieldErrors.supportedCategoryIds}</p>
              )}
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full py-3 text-xs sm:text-sm">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? 'Saving Changes...' : 'Save Facility Profile'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
