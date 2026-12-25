'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  Sparkles,
  ArrowRight,
  PlusCircle,
  Truck,
  Building2,
  CheckCircle2,
  Clock,
  Award,
  Leaf,
  Layers,
  ShieldCheck,
  Loader2,
  MapPin,
  RefreshCw,
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Accepted: 'bg-blue-100 text-blue-800 border-blue-200',
  Scheduled: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Collected: 'bg-purple-100 text-purple-800 border-purple-200',
  Received: 'bg-teal-100 text-teal-800 border-teal-200',
  Processing: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-gray-100 text-gray-700 border-gray-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
};

export default function UserDashboard() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [requests, setRequests] = useState<any[]>([]);
  const [wasteItems, setWasteItems] = useState<any[]>([]);
  const [userImpact, setUserImpact] = useState<any>(null);
  const [rewardsData, setRewardsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadDashboard = async () => {
    if (!user) return;
    try {
      const [reqRes, itemsRes, impactRes, rewardsRes] = await Promise.all([
        api.getUserRequests(),
        api.getUserWasteItems(),
        api.getUserImpact(),
        api.getUserRewards(),
      ]);
      setRequests(reqRes.requests || []);
      setWasteItems(itemsRes.items || []);
      setUserImpact(impactRes.userImpact || null);
      setRewardsData(rewardsRes || null);
    } catch (err) {
      console.error('Failed to load user dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboard();
    } else {
      router.push('/login');
    }
  }, [user]);

  const handleCancelRequest = async (id: number) => {
    if (!confirm(`Cancel disposal request #${id}?`)) return;
    setCancellingId(id);
    try {
      await api.cancelRequest(id);
      await loadDashboard();
    } catch (err: any) {
      alert(err.message || 'Could not cancel request.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading your e-waste dashboard...</p>
      </div>
    );
  }

  const activeRequests = requests.filter(
    (r) => !['Completed', 'Cancelled', 'Rejected'].includes(r.status)
  );
  const completedRequests = requests.filter((r) => r.status === 'Completed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* 1. Welcome & Quick CTA Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl border border-eco-border p-6 sm:p-8 shadow-subtle">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-eco-tint text-[11px] font-semibold text-eco-primary mb-1">
            <Leaf className="w-3.5 h-3.5" />
            <span>Citizen Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-eco-text">
            Welcome back, {user?.profile?.full_name || user?.username}!
          </h1>
          <p className="text-xs text-eco-muted">
            Locality: <span className="font-semibold text-eco-text">{user?.profile?.locality || 'Bengaluru'}</span> • Clean waste diversion record
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/classify" className="btn-primary text-xs sm:text-sm py-2.5 px-4">
            <PlusCircle className="w-4 h-4" />
            <span>Classify New Item</span>
          </Link>
          <Link href="/disposal" className="btn-secondary text-xs sm:text-sm py-2.5 px-4">
            <span>Book Disposal</span>
          </Link>
        </div>
      </div>

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="card-eco p-5">
          <span className="text-xs text-eco-muted font-medium block">Total Items Submitted</span>
          <span className="text-3xl font-bold text-eco-text mt-1 block">
            {wasteItems.length}
          </span>
          <span className="text-[11px] text-eco-muted mt-1 block">Classified hardware</span>
        </div>

        <div className="card-eco p-5">
          <span className="text-xs text-eco-muted font-medium block">Active In-Pipeline</span>
          <span className="text-3xl font-bold text-eco-primary mt-1 block">
            {activeRequests.length}
          </span>
          <span className="text-[11px] text-eco-muted mt-1 block">Scheduled / In transit</span>
        </div>

        <div className="card-eco p-5">
          <span className="text-xs text-eco-muted font-medium block">Verified Landfill Diverted</span>
          <span className="text-3xl font-bold text-emerald-700 mt-1 block">
            {userImpact?.totalWeightKg || '0.00'} <span className="text-base font-normal text-eco-muted">kg</span>
          </span>
          <span className="text-[11px] text-eco-muted mt-1 block">Physical scale weight</span>
        </div>

        <div className="card-eco p-5">
          <span className="text-xs text-eco-muted font-medium block">Earned EcoPoints</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-eco-primary">
              {rewardsData?.totalPoints || 0}
            </span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-[11px] text-eco-muted mt-1 block">50 pts per completed item</span>
        </div>
      </div>

      {/* 3. Active Disposal Requests Pipeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-eco-text flex items-center gap-2">
            <Clock className="w-5 h-5 text-eco-primary" />
            <span>Active Disposal Requests ({activeRequests.length})</span>
          </h2>
          <span className="text-xs text-eco-muted">Real-time status updates from recyclers</span>
        </div>

        {activeRequests.length === 0 ? (
          <div className="card-eco p-8 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="text-sm font-semibold text-eco-text">No active requests in progress</p>
            <p className="text-xs text-eco-muted">
              Submit a classified device for pickup or drop-off to start responsible disposal.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeRequests.map((r) => (
              <div key={r.id} className="card-eco space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-eco-muted">
                    Request #{r.id}
                  </span>
                  <span
                    className={`badge-tag border text-[11px] ${
                      STATUS_COLORS[r.status] || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  {r.image_path && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.image_path}
                      alt={r.item_name}
                      className="w-14 h-14 rounded-xl object-cover border border-eco-border shrink-0"
                    />
                  )}
                  <div>
                    <h3 className="text-sm font-semibold text-eco-text">{r.item_name}</h3>
                    <p className="text-xs text-eco-muted">
                      Category: <span className="text-eco-text font-medium">{r.category_name}</span>
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-eco-bg text-xs space-y-1 text-eco-muted">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-medium text-eco-text">
                      {r.disposal_method === 'pickup' ? (
                        <>
                          <Truck className="w-3.5 h-3.5 text-eco-primary" /> Doorstep Pickup
                        </>
                      ) : (
                        <>
                          <Building2 className="w-3.5 h-3.5 text-eco-secondary" /> Drop-off
                        </>
                      )}
                    </span>
                    <span>Date: {r.preferred_date ? String(r.preferred_date).slice(0, 10) : ''}</span>
                  </div>
                  <p className="truncate">Recycler: {r.recycler_name}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-eco-border/60">
                  <Link
                    href={`/disposal/${r.id}`}
                    className="text-xs font-semibold text-eco-primary hover:underline flex items-center gap-1"
                  >
                    <span>Track Timeline</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {['Pending', 'Accepted', 'Scheduled'].includes(r.status) && (
                    <button
                      onClick={() => handleCancelRequest(r.id)}
                      disabled={cancellingId === r.id}
                      className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
                    >
                      {cancellingId === r.id ? 'Cancelling...' : 'Cancel Request'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Completed Recycling History with Actual Recorded Weight */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-eco-text flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Completed Recycling Records ({completedRequests.length})</span>
          </h2>
          <span className="text-xs text-eco-muted">Verified weight processed at licensed facility</span>
        </div>

        {completedRequests.length === 0 ? (
          <div className="card-eco p-8 text-center text-xs text-eco-muted">
            Completed recycling records will appear here after physical verification by the recycler.
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-eco-border shadow-subtle overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-eco-bg border-b border-eco-border text-eco-muted uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Req ID</th>
                    <th className="px-6 py-3.5">Item Name</th>
                    <th className="px-6 py-3.5">Recycler</th>
                    <th className="px-6 py-3.5">Actual Weight</th>
                    <th className="px-6 py-3.5">Points Earned</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-eco-border">
                  {completedRequests.map((r) => (
                    <tr key={r.id} className="hover:bg-eco-bg/40 transition-colors">
                      <td className="px-6 py-4 font-mono font-medium text-eco-muted">#{r.id}</td>
                      <td className="px-6 py-4 font-semibold text-eco-text">{r.item_name}</td>
                      <td className="px-6 py-4 text-eco-muted">{r.recycler_name}</td>
                      <td className="px-6 py-4 font-bold text-emerald-700">
                        {r.actual_weight ? `${r.actual_weight} kg` : '—'}
                      </td>
                      <td className="px-6 py-4 font-semibold text-eco-primary">
                        +{r.earned_points || 50} pts
                      </td>
                      <td className="px-6 py-4">
                        <span className="badge-tag bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Completed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* 5. Achievement Badges Showcase */}
      <div className="bg-white rounded-3xl border border-eco-border p-6 sm:p-8 shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-base font-bold text-eco-text flex items-center gap-2">
              <Award className="w-5 h-5 text-eco-primary" />
              <span>Sustainability Achievements & Badges</span>
            </h3>
            <p className="text-xs text-eco-muted">
              Earned solely upon verified recycling completion — no points for submission only.
            </p>
          </div>
          <Link href="/rewards" className="text-xs font-semibold text-eco-primary hover:underline">
            View All Badges
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          {rewardsData?.achievements?.map((a: any) => (
            <div
              key={a.id}
              className={`p-4 rounded-2xl border transition-all text-center space-y-2 ${
                Boolean(a.is_earned)
                  ? 'bg-eco-tint/60 border-eco-primary/30 shadow-subtle'
                  : 'bg-eco-bg/40 border-eco-border/60 opacity-50'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center font-bold ${
                  Boolean(a.is_earned)
                    ? 'bg-eco-primary text-white'
                    : 'bg-neutral-200 text-neutral-500'
                }`}
              >
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-semibold text-eco-text">{a.name}</h4>
              <p className="text-[10px] text-eco-muted line-clamp-2">{a.description}</p>
              {Boolean(a.is_earned) && (
                <span className="badge-tag bg-emerald-100 text-emerald-800 text-[9px]">
                  Unlocked
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
