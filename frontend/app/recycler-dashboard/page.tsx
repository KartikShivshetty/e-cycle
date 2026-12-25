'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  Scale,
  Calendar,
  AlertCircle,
  Loader2,
  Check,
  ChevronRight,
  User,
  Phone,
} from 'lucide-react';

const STATUS_TABS = [
  'All',
  'Pending',
  'Accepted',
  'Scheduled',
  'Collected',
  'Received',
  'Processing',
  'Completed',
];

export default function RecyclerDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [requests, setRequests] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('All');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Completion Modal State
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [targetRequest, setTargetRequest] = useState<any>(null);
  const [actualWeight, setActualWeight] = useState('');
  const [weightError, setWeightError] = useState<string | null>(null);
  const [processingNotes, setProcessingNotes] = useState('');
  const [processingStatus, setProcessingStatus] = useState('fully_recycled');

  const fetchRequests = async () => {
    try {
      const res = await api.getRecyclerRequests();
      setRequests(res.requests || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch incoming requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === 'recycler' || user.role === 'admin')) {
      fetchRequests();
    } else if (user) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  }, [user]);

  // Handle direct transition (Accept / Reject / Scheduled / Collected / Received / Processing)
  const handleTransition = async (requestId: number, newStatus: string) => {
    setActionLoading(requestId);
    setError(null);
    try {
      await api.updateRequestStatus(requestId, { newStatus });
      await fetchRequests();
    } catch (err: any) {
      setError(err.message || 'Failed to update request status.');
    } finally {
      setActionLoading(null);
    }
  };

  // Open complete modal
  const openCompleteModal = (req: any) => {
    setTargetRequest(req);
    setActualWeight(req.estimated_weight ? String(req.estimated_weight) : '');
    setWeightError(null);
    setProcessingNotes('');
    setCompleteModalOpen(true);
  };

  // Submit completion with actual recorded weight
  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;

    const w = Number(actualWeight);
    if (!actualWeight.trim() || isNaN(w) || w <= 0 || w > 2000) {
      setWeightError('Enter a valid physical scale weight between 0.01 kg and 2000 kg.');
      return;
    }

    setWeightError(null);
    setActionLoading(targetRequest.id);
    setError(null);

    try {
      await api.updateRequestStatus(targetRequest.id, {
        newStatus: 'Completed',
        actualWeight: Number(actualWeight),
        processingNotes,
        processingStatus,
      });
      setCompleteModalOpen(false);
      setTargetRequest(null);
      await fetchRequests();
    } catch (err: any) {
      setError(err.message || 'Failed to complete recycling record.');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading recycler portal...</p>
      </div>
    );
  }

  // Filter requests by tab
  const filteredRequests =
    activeTab === 'All'
      ? requests
      : requests.filter((r) => r.status.toLowerCase() === activeTab.toLowerCase());

  // Metrics
  const totalPending = requests.filter((r) => r.status === 'Pending').length;
  const totalCompleted = requests.filter((r) => r.status === 'Completed').length;
  const totalWeight = requests
    .filter((r) => r.actual_weight)
    .reduce((sum, r) => sum + Number(r.actual_weight || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Recycler Header */}
      <div className="bg-white rounded-3xl border border-eco-border p-6 sm:p-8 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-eco-tint text-[11px] font-semibold text-eco-primary mb-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>Recycling Partner Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-eco-text">
            {user?.profile?.business_name || 'Recycling Partner Operations'}
          </h1>
          <p className="text-xs text-eco-muted">
            Locality: <span className="font-semibold text-eco-text">{user?.profile?.locality || 'Bengaluru'}</span> • Status: <span className="font-semibold text-eco-primary">{user?.profile?.account_status || 'Active Listing'}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-eco-bg border border-eco-border text-right">
            <span className="text-[10px] text-eco-muted uppercase tracking-wider block">Physical Diverted</span>
            <span className="text-lg font-bold text-emerald-700">{totalWeight.toFixed(2)} kg</span>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card-eco p-5">
          <span className="text-xs text-eco-muted block">Pending Review</span>
          <span className="text-3xl font-bold text-amber-600 mt-1 block">{totalPending}</span>
          <span className="text-[11px] text-eco-muted">Awaiting your response</span>
        </div>
        <div className="card-eco p-5">
          <span className="text-xs text-eco-muted block">Active Pipeline</span>
          <span className="text-3xl font-bold text-eco-primary mt-1 block">
            {requests.filter((r) => ['Accepted', 'Scheduled', 'Collected', 'Received', 'Processing'].includes(r.status)).length}
          </span>
          <span className="text-[11px] text-eco-muted">In logistics & processing</span>
        </div>
        <div className="card-eco p-5">
          <span className="text-xs text-eco-muted block">Completed Diversions</span>
          <span className="text-3xl font-bold text-emerald-700 mt-1 block">{totalCompleted}</span>
          <span className="text-[11px] text-eco-muted">Weighed & processed</span>
        </div>
        <div className="card-eco p-5">
          <span className="text-xs text-eco-muted block">Total Requests</span>
          <span className="text-3xl font-bold text-eco-text mt-1 block">{requests.length}</span>
          <span className="text-[11px] text-eco-muted">All-time volume</span>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-eco-border">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab
                ? 'bg-eco-primary text-white shadow-subtle'
                : 'text-eco-muted hover:text-eco-text hover:bg-eco-tint/60'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <div className="card-eco p-12 text-center text-xs text-eco-muted space-y-2">
          <Clock className="w-8 h-8 text-eco-muted mx-auto" />
          <p className="font-semibold text-eco-text">No requests in &quot;{activeTab}&quot; status</p>
          <p>Incoming customer disposal bookings will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-3xl border border-eco-border p-6 shadow-subtle space-y-4 hover:border-eco-primary/30 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-eco-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-semibold text-eco-muted">
                    Request #{req.id}
                  </span>
                  <span className="text-xs text-eco-muted">•</span>
                  <span className="text-xs font-semibold text-eco-text">
                    {req.customer_name || 'Customer'}
                  </span>
                  <span className="text-[11px] text-eco-muted">({req.customer_locality})</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="badge-tag bg-eco-tint text-eco-primary font-semibold text-xs">
                    {req.status}
                  </span>
                  <span className="text-xs text-eco-muted">
                    {req.disposal_method === 'pickup' ? 'Doorstep Pickup' : 'Drop-off'}
                  </span>
                </div>
              </div>

              {/* Item Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="flex items-start gap-3">
                  {req.image_path && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={req.image_path}
                      alt={req.item_name}
                      className="w-14 h-14 rounded-xl object-cover border border-eco-border shrink-0"
                    />
                  )}
                  <div>
                    <span className="text-[11px] text-eco-muted block">E-Waste Item:</span>
                    <p className="font-semibold text-eco-text text-sm">{req.item_name}</p>
                    <p className="text-eco-muted mt-0.5">{req.category_name} • Qty: {req.quantity || 1}</p>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-eco-muted block">Logistics Schedule:</span>
                  <p className="text-eco-text font-medium">
                    {req.preferred_date ? String(req.preferred_date).slice(0, 10) : 'Not specified'}
                  </p>
                  <p className="text-eco-muted mt-0.5">{req.preferred_time}</p>
                </div>

                <div>
                  <span className="text-[11px] text-eco-muted block">Customer Contact:</span>
                  <p className="text-eco-text font-medium">{req.customer_phone || 'Phone upon accept'}</p>
                  <p className="text-eco-muted mt-0.5 truncate">{req.pickup_address || 'Facility Drop-off'}</p>
                </div>
              </div>

              {/* Additional notes if any */}
              {req.additional_instructions && (
                <div className="p-2.5 rounded-xl bg-eco-bg text-xs text-eco-muted">
                  <span className="font-semibold text-eco-text">Customer Notes: </span>
                  {req.additional_instructions}
                </div>
              )}

              {/* Verified Recycling Details if Completed */}
              {req.status === 'Completed' && req.actual_weight && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                  <div>
                    <span className="font-bold">Verified Recorded Weight: {req.actual_weight} kg</span>
                    <p className="text-[11px] text-emerald-700 mt-0.5">{req.processing_notes}</p>
                  </div>
                  <span className="badge-tag bg-emerald-100 text-emerald-800">50 EcoPoints Awarded</span>
                </div>
              )}

              {/* Action Buttons Bar based on current status */}
              <div className="pt-3 border-t border-eco-border/80 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-eco-muted">
                  Current Workflow Stage: <strong className="text-eco-text">{req.status}</strong>
                </span>

                <div className="flex items-center gap-2">
                  {req.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => handleTransition(req.id, 'Accepted')}
                        disabled={actionLoading === req.id}
                        className="btn-primary text-xs py-1.5 px-3.5 bg-emerald-700 hover:bg-emerald-800"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept Request
                      </button>
                      <button
                        onClick={() => handleTransition(req.id, 'Rejected')}
                        disabled={actionLoading === req.id}
                        className="btn-secondary text-xs py-1.5 px-3 text-red-600 hover:bg-red-50"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {req.status === 'Accepted' && (
                    <button
                      onClick={() => handleTransition(req.id, 'Scheduled')}
                      disabled={actionLoading === req.id}
                      className="btn-primary text-xs py-1.5 px-3.5"
                    >
                      Mark as Scheduled
                    </button>
                  )}

                  {req.status === 'Scheduled' && (
                    <button
                      onClick={() => handleTransition(req.id, 'Collected')}
                      disabled={actionLoading === req.id}
                      className="btn-primary text-xs py-1.5 px-3.5"
                    >
                      Mark as Collected
                    </button>
                  )}

                  {req.status === 'Collected' && (
                    <button
                      onClick={() => handleTransition(req.id, 'Received')}
                      disabled={actionLoading === req.id}
                      className="btn-primary text-xs py-1.5 px-3.5"
                    >
                      Mark as Received at Facility
                    </button>
                  )}

                  {req.status === 'Received' && (
                    <button
                      onClick={() => handleTransition(req.id, 'Processing')}
                      disabled={actionLoading === req.id}
                      className="btn-primary text-xs py-1.5 px-3.5"
                    >
                      Begin Sorting / Processing
                    </button>
                  )}

                  {(req.status === 'Received' || req.status === 'Processing') && (
                    <button
                      onClick={() => openCompleteModal(req)}
                      disabled={actionLoading === req.id}
                      className="btn-primary text-xs py-1.5 px-4 bg-emerald-700 hover:bg-emerald-800"
                    >
                      <Scale className="w-3.5 h-3.5" /> Complete Recycling & Record Weight
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Complete Recycling Modal */}
      {completeModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-eco-border shadow-float max-w-lg w-full p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-eco-text">
                Record Physical Recycling Completion
              </h3>
              <p className="text-xs text-eco-muted">
                Request #{targetRequest.id}: {targetRequest.item_name}. Recording actual weight will award 50 points to the user.
              </p>
            </div>

            <form onSubmit={handleCompleteSubmit} noValidate className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Actual Recorded Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={actualWeight}
                  onChange={(e) => {
                    setActualWeight(e.target.value);
                    if (weightError) setWeightError(null);
                  }}
                  placeholder="e.g. 2.35"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 font-mono font-bold ${
                    weightError ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                  }`}
                />
                {weightError ? (
                  <p className="text-[11px] text-red-600 mt-1">{weightError}</p>
                ) : (
                  <span className="text-[10px] text-eco-muted mt-1 block">
                    Mandatory field: Enter physical scale weight for accurate SDG impact tracking.
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Processing Method / Status
                </label>
                <select
                  value={processingStatus}
                  onChange={(e) => setProcessingStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                >
                  <option value="fully_recycled">Fully Recycled & Material Extracted</option>
                  <option value="materials_recovered">Materials Recovered (Copper/Aluminum/Black Mass)</option>
                  <option value="disassembled">Disassembled for Refurbishing / Spare Parts</option>
                  <option value="sorted">Sorted & Hazardous Substances Isolated</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Processing Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={processingNotes}
                  onChange={(e) => setProcessingNotes(e.target.value)}
                  placeholder="e.g. Copper heatsink recovered, Li-ion pouch safely contained..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCompleteModalOpen(false)}
                  className="btn-secondary text-xs px-4 py-2.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading === targetRequest.id}
                  className="btn-primary text-xs px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800"
                >
                  {actionLoading === targetRequest.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Confirm & Mark Completed'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
