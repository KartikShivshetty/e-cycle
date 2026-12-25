'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  Bell,
  CheckCircle2,
  Check,
  Clock,
  Sparkles,
  Inbox,
  Loader2,
} from 'lucide-react';

export default function NotificationsPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadNotifications();
    } else {
      router.push('/login');
    }
  }, [user]);

  const handleMarkRead = async (id: number) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n))
      );
      refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      refreshUser();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-eco-primary" />
        <p className="text-xs text-eco-muted">Loading notifications...</p>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !Boolean(n.is_read)).length;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-tint text-xs font-semibold text-eco-primary">
            <Bell className="w-3.5 h-3.5" />
            <span>In-App Activity Feed</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-eco-text">
            Notifications ({notifications.length})
          </h1>
          <p className="text-xs text-eco-muted">
            {unreadCount > 0
              ? `${unreadCount} unread update(s) awaiting your attention.`
              : 'You are all caught up with your disposal updates.'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="btn-secondary text-xs py-2 px-3.5 self-start sm:self-auto"
          >
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-eco-border p-12 text-center text-xs text-eco-muted space-y-3">
          <Inbox className="w-12 h-12 text-eco-muted mx-auto" />
          <h3 className="text-base font-semibold text-eco-text">No Notifications Yet</h3>
          <p>Important updates regarding your requests will appear here in real time.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const isUnread = !Boolean(n.is_read);
            return (
              <div
                key={n.id}
                onClick={() => isUnread && handleMarkRead(n.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                  isUnread
                    ? 'bg-white border-eco-primary/40 shadow-subtle'
                    : 'bg-eco-bg/40 border-eco-border/70 opacity-70'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    isUnread ? 'bg-eco-tint text-eco-primary' : 'bg-neutral-200 text-neutral-500'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>

                <div className="space-y-1 flex-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-eco-text text-sm flex items-center gap-2">
                      {n.title}
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
                      )}
                    </h3>
                    <span className="text-[10px] text-eco-muted">
                      {n.created_at ? String(n.created_at).slice(0, 16).replace('T', ' ') : ''}
                    </span>
                  </div>
                  <p className="text-eco-muted leading-relaxed">{n.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
