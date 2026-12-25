'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  Recycle,
  Bell,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Award,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-eco-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-eco-tint flex items-center justify-center text-eco-primary group-hover:bg-eco-primary group-hover:text-white transition-all duration-300">
              <Recycle className="w-5 h-5 transition-transform duration-300 group-hover:rotate-180" />
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-lg tracking-tight text-eco-text flex items-center gap-1.5">
                E-Cycle
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded-md bg-eco-tint text-eco-primary">
                  Beta
                </span>
              </span>
              <span className="text-[10px] text-eco-muted hidden sm:inline -mt-0.5">
                Responsible Second Life
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/') ? 'text-eco-primary bg-eco-tint/70' : 'text-eco-muted hover:text-eco-text hover:bg-black/5'
              }`}
            >
              Home
            </Link>
            <Link
              href="/classify"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/classify') ? 'text-eco-primary bg-eco-tint/70' : 'text-eco-muted hover:text-eco-text hover:bg-black/5'
              }`}
            >
              Classify Waste
            </Link>
            <Link
              href="/recyclers"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/recyclers') ? 'text-eco-primary bg-eco-tint/70' : 'text-eco-muted hover:text-eco-text hover:bg-black/5'
              }`}
            >
              Find Recyclers
            </Link>
            <Link
              href="/impact"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/impact') ? 'text-eco-primary bg-eco-tint/70' : 'text-eco-muted hover:text-eco-text hover:bg-black/5'
              }`}
            >
              Impact
            </Link>

            {user?.role === 'user' && (
              <>
                <Link
                  href="/dashboard"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard') ? 'text-eco-primary bg-eco-tint/70' : 'text-eco-muted hover:text-eco-text hover:bg-black/5'
                  }`}
                >
                  My Dashboard
                </Link>
                <Link
                  href="/rewards"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/rewards') ? 'text-eco-primary bg-eco-tint/70' : 'text-eco-muted hover:text-eco-text hover:bg-black/5'
                  }`}
                >
                  Rewards
                </Link>
              </>
            )}

            {user?.role === 'recycler' && (
              <Link
                href="/recycler-dashboard"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/recycler-dashboard') ? 'text-eco-primary bg-eco-tint/70' : 'text-eco-muted hover:text-eco-text hover:bg-black/5'
                }`}
              >
                Recycler Portal
              </Link>
            )}

            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/admin') ? 'text-eco-primary bg-eco-tint/70' : 'text-eco-muted hover:text-eco-text hover:bg-black/5'
                }`}
              >
                Admin Panel
              </Link>
            )}
          </nav>

          {/* User Profile / Notifications / Auth Buttons */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* Points indicator for citizens */}
                {user.role === 'user' && (
                  <Link
                    href="/rewards"
                    className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-eco-tint text-eco-primary text-xs font-semibold hover:bg-emerald-100 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{user.points || 0} EcoPoints</span>
                  </Link>
                )}

                {/* Notifications Bell */}
                <Link
                  href="/notifications"
                  className="relative p-2 rounded-xl text-eco-muted hover:text-eco-text hover:bg-black/5 transition-colors"
                  aria-label="View notifications"
                >
                  <Bell className="w-5 h-5" />
                  {Number(user.unreadNotifications || 0) > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-600 ring-2 ring-white animate-pulse" />
                  )}
                </Link>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 pr-2 rounded-xl hover:bg-black/5 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-eco-primary text-white flex items-center justify-center text-xs font-semibold uppercase">
                      {user.username.slice(0, 2)}
                    </div>
                    <div className="hidden lg:flex flex-col text-left">
                      <span className="text-xs font-semibold text-eco-text truncate max-w-[100px]">
                        {user.username}
                      </span>
                      <span className="text-[10px] text-eco-muted capitalize">
                        {user.role}
                      </span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-eco-muted" />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-float border border-eco-border py-2 z-50"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2 border-b border-eco-border">
                        <p className="text-xs text-eco-muted">Signed in as</p>
                        <p className="text-sm font-semibold text-eco-text truncate">{user.username}</p>
                        <span className="badge-tag mt-1 bg-eco-tint text-eco-primary capitalize">
                          {user.role}
                        </span>
                      </div>

                      {user.role === 'user' && (
                        <>
                          <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 text-xs text-eco-text hover:bg-eco-tint transition-colors">
                            <UserIcon className="w-4 h-4 text-eco-muted" /> My Dashboard
                          </Link>
                          <Link href="/profile" className="flex items-center gap-2 px-4 py-2 text-xs text-eco-text hover:bg-eco-tint transition-colors">
                            <UserIcon className="w-4 h-4 text-eco-muted" /> Profile Settings
                          </Link>
                          <Link href="/rewards" className="flex items-center gap-2 px-4 py-2 text-xs text-eco-text hover:bg-eco-tint transition-colors">
                            <Award className="w-4 h-4 text-eco-muted" /> Rewards & Badges
                          </Link>
                          <Link href="/complaints" className="flex items-center gap-2 px-4 py-2 text-xs text-eco-text hover:bg-eco-tint transition-colors">
                            <ShieldCheck className="w-4 h-4 text-eco-muted" /> Support & Complaints
                          </Link>
                        </>
                      )}

                      {user.role === 'recycler' && (
                        <>
                          <Link href="/recycler-dashboard" className="flex items-center gap-2 px-4 py-2 text-xs text-eco-text hover:bg-eco-tint transition-colors">
                            <UserIcon className="w-4 h-4 text-eco-muted" /> Recycler Portal
                          </Link>
                          <Link href="/profile" className="flex items-center gap-2 px-4 py-2 text-xs text-eco-text hover:bg-eco-tint transition-colors">
                            <UserIcon className="w-4 h-4 text-eco-muted" /> Facility Profile
                          </Link>
                        </>
                      )}

                      {user.role === 'admin' && (
                        <Link href="/admin" className="flex items-center gap-2 px-4 py-2 text-xs text-eco-text hover:bg-eco-tint transition-colors">
                          <ShieldCheck className="w-4 h-4 text-eco-muted" /> Admin Dashboard
                        </Link>
                      )}

                      <div className="border-t border-eco-border mt-1 pt-1">
                        <button
                          onClick={logout}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4 text-red-500" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-secondary text-xs sm:text-sm py-2 px-3.5">
                  Sign In
                </Link>
                <Link href="/register" className="btn-primary text-xs sm:text-sm py-2 px-3.5">
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-eco-muted hover:text-eco-text hover:bg-black/5"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-eco-border bg-white px-4 pt-2 pb-6 space-y-1">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-eco-text hover:bg-eco-tint"
          >
            Home
          </Link>
          <Link
            href="/classify"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-eco-text hover:bg-eco-tint"
          >
            Classify Waste
          </Link>
          <Link
            href="/recyclers"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-eco-text hover:bg-eco-tint"
          >
            Find Recyclers
          </Link>
          <Link
            href="/impact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-eco-text hover:bg-eco-tint"
          >
            Impact
          </Link>

          {user?.role === 'user' && (
            <>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-eco-text hover:bg-eco-tint"
              >
                My Dashboard
              </Link>
              <Link
                href="/rewards"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-eco-text hover:bg-eco-tint"
              >
                Rewards & Badges
              </Link>
            </>
          )}

          {user?.role === 'recycler' && (
            <Link
              href="/recycler-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-eco-text hover:bg-eco-tint"
            >
              Recycler Portal
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-eco-text hover:bg-eco-tint"
            >
              Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
