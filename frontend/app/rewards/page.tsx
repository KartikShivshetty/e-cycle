'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  Sparkles,
  Award,
  ShieldCheck,
  Leaf,
  Repeat,
  CheckCircle2,
  Lock,
  ArrowRight,
  Clock,
  Loader2,
} from 'lucide-react';

const BADGE_ICONS: Record<string, React.ReactNode> = {
  Sparkles: <Sparkles className="w-5 h-5 text-amber-500" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5 text-emerald-600" />,
  Award: <Award className="w-5 h-5 text-indigo-600" />,
  Leaf: <Leaf className="w-5 h-5 text-emerald-600" />,
  Repeat: <Repeat className="w-5 h-5 text-teal-600" />,
};

export default function RewardsPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [rewardsData, setRewardsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    api
      .getUserRewards()
      .then((res) => setRewardsData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading your EcoPoints balance...</p>
      </div>
    );
  }

  const transactions = rewardsData?.transactions || [];
  const achievements = rewardsData?.achievements || [];
  const totalPoints = rewardsData?.totalPoints || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-tint text-xs font-semibold text-eco-primary">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gamified Sustainability Incentives</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-eco-text">
          EcoPoints & Sustainability Badges
        </h1>
        <p className="text-sm text-eco-muted leading-relaxed">
          Earn points and milestones exclusively upon verified completion of electronic recycling. Accountability ensures genuine circular economy participation.
        </p>
      </div>

      {/* Points Hero Card */}
      <div className="bg-white rounded-3xl border border-eco-border p-8 sm:p-10 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-eco-muted">Your Current Balance</span>
          <div className="flex items-center gap-3">
            <span className="text-4xl sm:text-5xl font-extrabold text-eco-primary">
              {totalPoints}
            </span>
            <span className="text-xl font-semibold text-eco-text">EcoPoints</span>
          </div>
          <p className="text-xs text-eco-muted">
            +50 EcoPoints awarded for each verified and weighed physical disposal completion.
          </p>
        </div>

        <Link href="/classify" className="btn-primary text-xs sm:text-sm py-3 px-5 self-start sm:self-auto">
          <span>Recycle More & Earn</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Achievement Badges Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-eco-text flex items-center gap-2">
            <Award className="w-5 h-5 text-eco-primary" />
            <span>Achievement Badges</span>
          </h2>
          <span className="text-xs text-eco-muted">Unlocked as your recycling impact grows</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {achievements.map((badge: any) => {
            const isEarned = Boolean(badge.is_earned);
            return (
              <div
                key={badge.id}
                className={`card-eco flex items-start gap-4 transition-all ${
                  isEarned
                    ? 'border-eco-primary/40 bg-white shadow-subtle'
                    : 'border-eco-border/70 bg-eco-bg/50 opacity-60'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    isEarned ? 'bg-eco-tint text-eco-primary' : 'bg-neutral-200 text-neutral-400'
                  }`}
                >
                  {isEarned ? (
                    BADGE_ICONS[badge.icon] || <Award className="w-6 h-6 text-eco-primary" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-eco-text">{badge.name}</h3>
                    {isEarned ? (
                      <span className="badge-tag bg-emerald-100 text-emerald-800 text-[10px]">
                        Unlocked
                      </span>
                    ) : (
                      <span className="text-[10px] text-eco-muted font-medium">
                        {badge.points_required} pts
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-eco-muted leading-relaxed">{badge.description}</p>
                  {isEarned && badge.earned_at && (
                    <span className="text-[10px] text-eco-primary font-medium block pt-1">
                      Unlocked on {String(badge.earned_at).slice(0, 10)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Points Transaction Ledger */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-eco-text flex items-center gap-2">
            <Clock className="w-5 h-5 text-eco-primary" />
            <span>Reward Points Ledger</span>
          </h2>
          <span className="text-xs text-eco-muted">Verified physical recycling transactions</span>
        </div>

        {transactions.length === 0 ? (
          <div className="card-eco p-8 text-center text-xs text-eco-muted">
            No reward transactions yet. Complete your first disposal request to earn 50 EcoPoints.
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-eco-border shadow-subtle overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-eco-bg border-b border-eco-border text-eco-muted uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Tx ID</th>
                    <th className="px-6 py-3.5">Disposal Item</th>
                    <th className="px-6 py-3.5">Recycling Partner</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-eco-border">
                  {transactions.map((t: any) => (
                    <tr key={t.id} className="hover:bg-eco-bg/40 transition-colors">
                      <td className="px-6 py-4 font-mono font-medium text-eco-muted">#{t.id}</td>
                      <td className="px-6 py-4 font-semibold text-eco-text">
                        {t.item_name} (Req #{t.disposal_request_id})
                      </td>
                      <td className="px-6 py-4 text-eco-muted">{t.recycler_name}</td>
                      <td className="px-6 py-4 text-eco-muted">
                        {t.created_at ? String(t.created_at).slice(0, 10) : '—'}
                      </td>
                      <td className="px-6 py-4 font-bold text-emerald-700">
                        +{t.points} EcoPoints
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
