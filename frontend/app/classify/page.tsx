'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { validateWasteSubmission, FieldErrors } from '@/lib/validation';
import {
  Upload,
  Image as ImageIcon,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  Info,
  Sparkles,
  Loader2,
  Check,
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
];

export default function ClassifyPage() {
  const router = useRouter();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number>(1);
  const [condition, setCondition] = useState<string>('dead_damaged');
  const [itemName, setItemName] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [estimatedWeight, setEstimatedWeight] = useState('');
  const [locality, setLocality] = useState('Indiranagar');
  const [pincode, setPincode] = useState('560038');

  // Image Upload & Preview
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Recommendations state
  const [recommendations, setRecommendations] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [submittedItem, setSubmittedItem] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    api.getCategories().then((res) => {
      setCategories(res.categories || []);
      if (res.categories?.length > 0) {
        setSelectedCategory(res.categories[0].id);
      }
    });
  }, []);

  // Fetch recommendations whenever category or condition changes
  useEffect(() => {
    if (selectedCategory) {
      api.getCategoryRecommendations(selectedCategory, condition).then((res) => {
        setRecommendations(res.recommendations);
      });
    }
  }, [selectedCategory, condition]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
      if (!allowed.includes(file.type)) {
        setFieldErrors({ ...fieldErrors, image: 'Only JPEG, PNG, or WebP images are allowed.' });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setFieldErrors({ ...fieldErrors, image: 'Image size must be 5MB or less.' });
        return;
      }
      setFieldErrors({ ...fieldErrors, image: '' });
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }

    setError(null);
    const errs = validateWasteSubmission({
      itemName,
      description,
      quantity,
      estimatedWeight,
      pincode,
      selectedImage,
    });
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('categoryId', String(selectedCategory));
      formData.append('itemName', itemName);
      formData.append('description', description);
      formData.append('quantity', String(quantity));
      if (estimatedWeight) formData.append('estimatedWeight', estimatedWeight);
      formData.append('conditionType', condition);
      formData.append('locality', locality);
      formData.append('pincode', pincode);
      if (selectedImage) {
        formData.append('image', selectedImage);
      }

      const res = await api.submitWasteItem(formData);
      if (res.success && res.wasteItem) {
        setSubmittedItem(res.wasteItem);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit electronic waste item.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-tint text-xs font-semibold text-eco-primary">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Waste Submission & Classification Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-eco-text">
          Classify Your Electronic Waste
        </h1>
        <p className="text-sm text-eco-muted leading-relaxed">
          Provide device specifications and condition. Receive immediate safety guidance, chemical handling precautions, and prepare your item for local recycling.
        </p>
      </div>

      {submittedItem ? (
        /* Submission Success View */
        <div className="bg-white rounded-3xl border border-eco-border p-8 sm:p-12 shadow-subtle space-y-8 max-w-3xl mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-eco-text">
              E-Waste Item Classified Successfully!
            </h2>
            <p className="text-sm text-eco-muted">
              Item <span className="font-semibold text-eco-text">&quot;{submittedItem.itemName}&quot;</span> has been recorded in your disposal ledger.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-eco-bg text-left border border-eco-border space-y-2">
            <div className="flex items-center justify-between text-xs text-eco-muted">
              <span>Item ID: #{submittedItem.id}</span>
              <span className="badge-tag bg-eco-tint text-eco-primary capitalize">
                {submittedItem.conditionType.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-eco-text font-medium">
              Recommended Handover: <span className="capitalize font-semibold text-eco-primary">{recommendations?.recommendedDisposalMethod || 'either'}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => router.push(`/disposal?itemId=${submittedItem.id}`)}
              className="btn-primary w-full sm:w-auto px-6 py-3"
            >
              <span>Connect with a Recycler Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setSubmittedItem(null);
                setItemName('');
                setDescription('');
                setSelectedImage(null);
                setPreviewUrl(null);
              }}
              className="btn-secondary w-full sm:w-auto px-6 py-3"
            >
              Classify Another Device
            </button>
          </div>
        </div>
      ) : (
        /* Main Classification Form & Guidelines Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Form & Image Upload (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-eco-border p-6 sm:p-8 shadow-subtle space-y-6">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Method A: Image Upload Box */}
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-2">
                  Device Photograph (Method A)
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors bg-eco-bg/40 hover:bg-eco-tint/30 ${
                    fieldErrors.image ? 'border-red-400' : 'border-eco-border hover:border-eco-primary'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImageChange}
                  />

                  {previewUrl ? (
                    <div className="space-y-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt="E-waste item preview"
                        className="max-h-48 mx-auto rounded-xl object-contain border border-eco-border shadow-subtle"
                      />
                      <p className="text-xs text-eco-primary font-medium">Click to change photograph</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-full bg-eco-tint text-eco-primary flex items-center justify-center mx-auto">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-semibold text-eco-text">
                        Click to upload electronic waste photograph
                      </p>
                      <p className="text-[11px] text-eco-muted">
                        JPEG, PNG, or WebP up to 5MB. Photo will be saved to your submission history.
                      </p>
                    </div>
                  )}
                </div>
                {fieldErrors.image && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.image}</p>}
              </div>

              {/* Method B: Structured Category Selection */}
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-2">
                  Waste Category (Method B — Structured Selection)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCategory(c.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedCategory === c.id
                          ? 'border-eco-primary bg-eco-tint text-eco-primary font-semibold shadow-subtle'
                          : 'border-eco-border bg-white text-eco-muted hover:border-eco-secondary'
                      }`}
                    >
                      <span className="text-xs block truncate">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Device Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-eco-text mb-1">
                    Device / Item Name *
                  </label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => {
                      setItemName(e.target.value);
                      if (fieldErrors.itemName) setFieldErrors({ ...fieldErrors, itemName: '' });
                    }}
                    placeholder="e.g. Dell Inspiron 15 (2016)"
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                      fieldErrors.itemName ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                    }`}
                  />
                  {fieldErrors.itemName && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.itemName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-eco-text mb-1">
                    Current Condition *
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                  >
                    <option value="working">Working / Usable</option>
                    <option value="repairable">Minor defect / Repairable</option>
                    <option value="dead_damaged">Dead / Damaged hardware</option>
                    <option value="broken_parts">Shattered / Parts only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Item Description *
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (fieldErrors.description) setFieldErrors({ ...fieldErrors, description: '' });
                  }}
                  placeholder="Mention known issues (e.g. swollen battery, cracked screen, hard drive removed, missing charger)..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                    fieldErrors.description ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {fieldErrors.description && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.description}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-eco-text mb-1">Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(Number(e.target.value));
                      if (fieldErrors.quantity) setFieldErrors({ ...fieldErrors, quantity: '' });
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                      fieldErrors.quantity ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                    }`}
                  />
                  {fieldErrors.quantity && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.quantity}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-eco-text mb-1">
                    Approx. Weight (kg, if known)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    placeholder="e.g. 2.1"
                    value={estimatedWeight}
                    onChange={(e) => {
                      setEstimatedWeight(e.target.value);
                      if (fieldErrors.estimatedWeight) setFieldErrors({ ...fieldErrors, estimatedWeight: '' });
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                      fieldErrors.estimatedWeight ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                    }`}
                  />
                  {fieldErrors.estimatedWeight && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.estimatedWeight}</p>}
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-eco-text mb-1">Locality *</label>
                  <select
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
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
                    value={pincode}
                    onChange={(e) => {
                      setPincode(e.target.value);
                      if (fieldErrors.pincode) setFieldErrors({ ...fieldErrors, pincode: '' });
                    }}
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
                className="btn-primary w-full py-3.5 text-sm disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Recording Item & Classifying...</span>
                  </>
                ) : (
                  <>
                    <span>Submit E-Waste Item</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Dynamic Recommendations & Future AI Architecture (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Dynamic Recommendations Box */}
            <div className="bg-white rounded-3xl border border-eco-border p-6 shadow-subtle space-y-5">
              <div className="flex items-center gap-2 border-b border-eco-border pb-3">
                <Info className="w-4 h-4 text-eco-primary" />
                <h3 className="text-sm font-semibold text-eco-text">
                  Disposal Guidance & Safety
                </h3>
              </div>

              {recommendations ? (
                <div className="space-y-4 text-xs">
                  {/* Category Badge */}
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-eco-text">{recommendations.categoryName}</span>
                    <span className="badge-tag bg-eco-tint text-eco-primary capitalize">
                      Preferred: {recommendations.recommendedDisposalMethod}
                    </span>
                  </div>

                  {/* Safety Precautions (Critical) */}
                  <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
                    <div className="flex items-center gap-1.5 text-amber-800 font-semibold text-xs">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Precautionary Safety Advice</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-amber-900 leading-relaxed text-[11px]">
                      {recommendations.safetyPrecautions?.map((s: string, idx: number) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  {/* General Handling */}
                  <div className="space-y-1.5">
                    <span className="font-semibold text-eco-text block">Recommended Actions:</span>
                    <ul className="list-disc list-inside space-y-1 text-eco-muted leading-relaxed text-[11px]">
                      {recommendations.generalGuidance?.map((g: string, idx: number) => (
                        <li key={idx}>{g}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Data Privacy Advice if applicable */}
                  {recommendations.dataPrivacyAdvice && (
                    <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-1 text-[11px] text-blue-900">
                      <span className="font-semibold block">Data Privacy Guideline:</span>
                      <ul className="list-disc list-inside space-y-0.5">
                        {recommendations.dataPrivacyAdvice.map((d: string, idx: number) => (
                          <li key={idx}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Prohibited Actions */}
                  <div className="space-y-1 text-[11px] text-red-700">
                    <span className="font-semibold block">Prohibited Disposal:</span>
                    <ul className="list-disc list-inside space-y-0.5">
                      {recommendations.prohibitedActions?.map((p: string, idx: number) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-[10px] text-eco-muted italic border-t border-eco-border pt-2">
                    {recommendations.disclaimer}
                  </p>
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-eco-muted">
                  Select a category to view customized handling instructions.
                </div>
              )}
            </div>

            {/* Disposal Preparation Checklist */}
            <div className="p-5 rounded-3xl bg-eco-tint/50 border border-eco-secondary/40 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-eco-primary" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-eco-primary">
                  Handover Checklist
                </h4>
              </div>
              <ul className="space-y-1.5 text-[11px] text-eco-muted leading-relaxed">
                <li>1. Upload a clear photo of the device for recycler inspection.</li>
                <li>2. Select the closest matching waste category & condition.</li>
                <li>3. Back up and wipe personal data or remove SIM/SD cards.</li>
                <li>4. Tape exposed battery terminals before pickup or drop-off.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
