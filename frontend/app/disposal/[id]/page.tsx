'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Truck,
  Building2,
  Scale,
  MapPin,
  Phone,
  AlertTriangle,
  XCircle,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';

const LIFECYCLE_STEPS = [
  'Pending',
  'Accepted',
  'Scheduled',
  'Collected',
  'Received',
  'Processing',
  'Completed',
];

export default function DisposalTrackingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const requestId = Number(params.id);

  const [reqData, setReqData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = async () => {
    try {
      const res = await api.getRequestById(requestId);
      setReqData(res.request);
    } catch (err: any) {
      setError(err.message || 'Failed to load disposal request details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (requestId) {
      loadDetail();
    }
  }, [user, authLoading, requestId]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this disposal request?')) return;
    setCancelling(true);
    setError(null);
    try {
      await api.cancelRequest(requestId);
      await loadDetail();
    } catch (err: any) {
      setError(err.message || 'Could not cancel request.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading disposal tracking timeline...</p>
      </div>
    );
  }

  if (error || !reqData) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-4">
        <h2 className="text-xl font-semibold text-eco-text">Request Unavailable</h2>
        <p className="text-xs text-eco-muted">{error || 'Disposal request not found.'}</p>
        <Link href="/dashboard" className="btn-secondary text-xs px-4 py-2">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const isTerminalNegative = ['Cancelled', 'Rejected'].includes(reqData.status);
  const currentStepIdx = LIFECYCLE_STEPS.indexOf(reqData.status);
  const canCancel =
    user?.role === 'user' && ['Pending', 'Accepted', 'Scheduled'].includes(reqData.status);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <Link
          href={user?.role === 'recycler' ? '/recycler-dashboard' : '/dashboard'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-eco-muted hover:text-eco-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="btn-secondary text-xs py-2 px-3.5 text-red-600 hover:bg-red-50 border-red-200"
          >
            {cancelling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
            <span>Cancel Request</span>
          </button>
        )}
      </div>

      {/* Main Status Timeline Card */}
      <div className="bg-white rounded-3xl border border-eco-border p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-eco-border pb-4">
          <div>
            <span className="text-xs font-mono text-eco-muted">Disposal Request #{reqData.id}</span>
            <h1 className="text-2xl font-bold text-eco-text mt-0.5">{reqData.item_name}</h1>
          </div>
          <span
            className={`badge-tag text-xs px-3 py-1 border ${
              reqData.status === 'Completed'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                : isTerminalNegative
                ? 'bg-red-100 text-red-800 border-red-200'
                : 'bg-eco-tint text-eco-primary border-eco-secondary/40'
            }`}
          >
            {reqData.status}
          </span>
        </div>

        {/* Lifecycle Stepper */}
        {isTerminalNegative ? (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              This request was marked as <strong>{reqData.status}</strong> and is no longer active.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-7 gap-2 pt-2">
            {LIFECYCLE_STEPS.map((step, idx) => {
              const reached = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <div
                  key={step}
                  className={`p-3 rounded-2xl border text-center space-y-1 transition-all ${
                    isCurrent
                      ? 'bg-eco-primary text-white border-eco-primary shadow-subtle'
                      : reached
                      ? 'bg-eco-tint text-eco-primary border-eco-secondary/50'
                      : 'bg-eco-bg/50 text-eco-muted border-eco-border opacity-60'
                  }`}
                >
                  <div className="text-[10px] font-mono opacity-80">0{idx + 1}</div>
                  <div className="text-[11px] font-semibold">{step}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Item + Image + Recycler Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Waste Item & Photo */}
        <div className="bg-white rounded-3xl border border-eco-border p-6 shadow-subtle space-y-4">
          <h2 className="text-sm font-bold text-eco-text">Submitted Item Details</h2>

          {reqData.image_path ? (
            <div className="rounded-2xl overflow-hidden border border-eco-border bg-eco-bg/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={reqData.image_path}
                alt={reqData.item_name}
                className="w-full max-h-56 object-contain mx-auto"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-eco-border bg-eco-bg/40 py-8 text-center text-xs text-eco-muted space-y-1">
              <ImageIcon className="w-7 h-7 mx-auto opacity-50" />
              <p>No photograph uploaded for this submission</p>
            </div>
          )}

          <div className="space-y-2 text-xs">
            <p><span className="text-eco-muted">Category:</span> <strong className="text-eco-text">{reqData.category_name}</strong></p>
            <p><span className="text-eco-muted">Condition:</span> <strong className="text-eco-text capitalize">{String(reqData.condition_type).replace('_', ' ')}</strong></p>
            <p><span className="text-eco-muted">Quantity:</span> <strong className="text-eco-text">{reqData.quantity}</strong></p>
            {reqData.estimated_weight && (
              <p><span className="text-eco-muted">Estimated Weight:</span> <strong className="text-eco-text">{reqData.estimated_weight} kg</strong></p>
            )}
            <p className="text-eco-muted leading-relaxed pt-1">{reqData.item_description}</p>
          </div>
        </div>

        {/* Logistics & Recycler Info */}
        <div className="bg-white rounded-3xl border border-eco-border p-6 shadow-subtle space-y-5">
          <h2 className="text-sm font-bold text-eco-text">Logistics & Recycling Partner</h2>

          <div className="p-4 rounded-2xl bg-eco-bg/60 border border-eco-border space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-eco-text flex items-center gap-1.5">
                {reqData.disposal_method === 'pickup' ? (
                  <>
                    <Truck className="w-4 h-4 text-eco-primary" /> Doorstep Pickup
                  </>
                ) : (
                  <>
                    <Building2 className="w-4 h-4 text-eco-secondary" /> Facility Drop-off
                  </>
                )}
              </span>
              <span className="text-eco-muted">
                {reqData.preferred_date ? String(reqData.preferred_date).slice(0, 10) : ''} • {reqData.preferred_time}
              </span>
            </div>
            {reqData.pickup_address && (
              <p className="text-eco-muted">
                <strong className="text-eco-text">Pickup Address:</strong> {reqData.pickup_address}
              </p>
            )}
            {reqData.additional_instructions && (
              <p className="text-eco-muted">
                <strong className="text-eco-text">Instructions:</strong> {reqData.additional_instructions}
              </p>
            )}
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-eco-text text-sm">{reqData.recycler_name}</h3>
              <span className="badge-tag bg-neutral-100 text-neutral-700 border border-neutral-200 text-[10px]">
                {reqData.recycler_account_status}
              </span>
            </div>
            <p className="text-eco-muted flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-eco-primary" /> {reqData.recycler_phone} ({reqData.recycler_contact})
            </p>
            <p className="text-eco-muted flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-eco-primary mt-0.5 shrink-0" />
              <span>{reqData.recycler_address}, {reqData.recycler_locality} - {reqData.recycler_pincode}</span>
            </p>
          </div>

          {reqData.status === 'Completed' && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-xs text-emerald-900">
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-emerald-700" /> Verified Weight: {reqData.actual_weight} kg
                </span>
                <span>+{reqData.earned_points || 50} EcoPoints</span>
              </div>
              {reqData.processing_notes && (
                <p className="text-[11px] text-emerald-800">{reqData.processing_notes}</p>
              )}
            </div>
          )}

          {reqData.recommendations?.safetyPrecautions?.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1 text-[11px] text-amber-900">
              <span className="font-semibold flex items-center gap-1.5 text-amber-800">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Handling Safety Reminder
              </span>
              <p>{reqData.recommendations.safetyPrecautions[0]}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
