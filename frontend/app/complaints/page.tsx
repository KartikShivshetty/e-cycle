'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { validateComplaintForm, FieldErrors } from '@/lib/validation';
import {
  ShieldAlert,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';

const STATUS_BADGES: Record<string, string> = {
  Open: 'bg-amber-100 text-amber-800 border-amber-200',
  'Under Review': 'bg-blue-100 text-blue-800 border-blue-200',
  Resolved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
};

export default function ComplaintsPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [complaints, setComplaints] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [recyclers, setRecyclers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [selectedRequestId, setSelectedRequestId] = useState('');
  const [selectedRecyclerId, setSelectedRecyclerId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = async () => {
    try {.
      
      const [compRes, reqRes, recRes] = await Promise.all([
        api.getUserComplaints().catch(() => ({ complaints: [] })),
        api.getUserRequests().catch(() => ({ requests: [] })),
        api.getRecyclers().catch(() => ({ recyclers: [] })),
      ]);
      setComplaints(compRes.complaints || []);
      setRequests(reqRes.requests || []);
      setRecyclers(recRes.recyclers || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    } else {
      router.push('/login');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const errs = validateComplaintForm(subject, description);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);

    try {
      await api.submitComplaint({
        subject,
        description,
        disposalRequestId: selectedRequestId ? Number(selectedRequestId) : null,
        recyclerId: selectedRecyclerId ? Number(selectedRecyclerId) : null,
      });

      setSuccessMsg('Your ticket has been logged and assigned to administration review.');
      setSubject('');
      setDescription('');
      setSelectedRequestId('');
      setSelectedRecyclerId('');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading support ledger...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-tint text-xs font-semibold text-eco-primary">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>User Assistance & Recycler Oversight</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-eco-text">
          Support & Feedback Tickets
        </h1>
        <p className="text-sm text-eco-muted leading-relaxed">
          Report logistics delays, pickup issues, or share feedback regarding recycler conduct. Tickets are monitored by E-Cycle administrators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Submit Ticket Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-eco-border p-6 sm:p-8 shadow-subtle space-y-5">
          <h2 className="text-base font-bold text-eco-text">
            Submit a New Support Ticket
          </h2>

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

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">Subject *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (fieldErrors.subject) setFieldErrors({ ...fieldErrors, subject: '' });
                }}
                placeholder="Brief summary of your query or issue..."
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                  fieldErrors.subject ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                }`}
              />
              {fieldErrors.subject && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.subject}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Related Request (Optional)
                </label>
                <select
                  value={selectedRequestId}
                  onChange={(e) => setSelectedRequestId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                >
                  <option value="">None / General Issue</option>
                  {requests.map((r) => (
                    <option key={r.id} value={r.id}>
                      #{r.id} — {r.item_name} ({r.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-eco-text mb-1">
                  Related Recycler (Optional)
                </label>
                <select
                  value={selectedRecyclerId}
                  onChange={(e) => setSelectedRecyclerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-eco-border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                >
                  <option value="">None / General Issue</option>
                  {recyclers.map((rec) => (
                    <option key={rec.id} value={rec.id}>
                      {rec.business_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-eco-text mb-1">
                Detailed Description *
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (fieldErrors.description) setFieldErrors({ ...fieldErrors, description: '' });
                }}
                placeholder="Provide details about date, recycler response, or questions regarding item handling..."
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-eco-bg/50 focus:bg-white text-xs text-eco-text focus:outline-none focus:ring-2 ${
                  fieldErrors.description ? 'border-red-400 focus:ring-red-200' : 'border-eco-border focus:ring-eco-primary/20'
                }`}
              />
              {fieldErrors.description && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.description}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 text-xs disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Ticket...</span>
                </>
              ) : (
                <>
                  <span>Submit Ticket</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Existing Complaints List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-bold text-eco-text flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-eco-primary" />
            <span>My Submitted Tickets ({complaints.length})</span>
          </h2>

          {complaints.length === 0 ? (
            <div className="card-eco p-8 text-center text-xs text-eco-muted space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="font-semibold text-eco-text">No open complaints</p>
              <p>You have not logged any grievances.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map((c) => (
                <div key={c.id} className="card-eco p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-eco-muted text-[11px]">Ticket #{c.id}</span>
                    <span
                      className={`badge-tag border text-[10px] ${
                        STATUS_BADGES[c.status] || 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-eco-text">{c.subject}</h3>
                  <p className="text-eco-muted text-[11px] leading-relaxed">{c.description}</p>
                  {c.recycler_name && (
                    <p className="text-[10px] text-eco-primary font-medium pt-1">
                      Target Partner: {c.recycler_name}
                    </p>
                  )}
                  <span className="text-[10px] text-eco-muted block pt-1 border-t border-eco-border/60">
                    Logged: {c.created_at ? String(c.created_at).slice(0, 10) : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
