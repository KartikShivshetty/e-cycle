import React from 'react';
import Link from 'next/link';
import { Recycle, Globe, Shield, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-eco-border pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-eco-border">
          {/* Brand & Mission */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-eco-tint flex items-center justify-center text-eco-primary">
                <Recycle className="w-4 h-4" />
              </div>
              <span className="font-semibold text-lg text-eco-text">E-Cycle</span>
            </div>
            <p className="text-xs text-eco-muted leading-relaxed">
              Give electronics a responsible second life. Connecting urban citizens with verified local recycling partners, classification guidance, and transparent environmental tracking.
            </p>
            <div className="flex items-center gap-2 text-xs text-eco-primary font-medium">
              <Globe className="w-4 h-4 text-emerald-600" />
              <span>Bengaluru Pilot Project</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-eco-text uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2 text-xs text-eco-muted">
              <li>
                <Link href="/classify" className="hover:text-eco-primary transition-colors">
                  Waste Classification
                </Link>
              </li>
              <li>
                <Link href="/recyclers" className="hover:text-eco-primary transition-colors">
                  Recycler Directory
                </Link>
              </li>
              <li>
                <Link href="/impact" className="hover:text-eco-primary transition-colors">
                  Environmental Impact
                </Link>
              </li>
              <li>
                <Link href="/rewards" className="hover:text-eco-primary transition-colors">
                  EcoPoints & Rewards
                </Link>
              </li>
            </ul>
          </div>

          {/* SDG Alignment */}
          <div>
            <h4 className="text-xs font-semibold text-eco-text uppercase tracking-wider mb-3">SDG Alignment</h4>
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-eco-bg border border-eco-border text-xs">
                <span className="font-semibold text-eco-primary block">SDG 11: Sustainable Cities</span>
                <span className="text-[11px] text-eco-muted">Decentralized e-waste collection and hazardous diversion.</span>
              </div>
              <div className="p-2.5 rounded-xl bg-eco-bg border border-eco-border text-xs">
                <span className="font-semibold text-eco-primary block">SDG 12: Responsible Consumption</span>
                <span className="text-[11px] text-eco-muted">Resource recovery, secondary metals, zero open burning.</span>
              </div>
            </div>
          </div>

          {/* College Project Disclaimer */}
          <div>
            <h4 className="text-xs font-semibold text-eco-text uppercase tracking-wider mb-3">Project Review</h4>
            <p className="text-xs text-eco-muted leading-relaxed">
              Developed as a College Major Project. Features transparent account disclosures, idempotent database seeds, and modular architecture designed for vision AI integration.
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-eco-tint text-[11px] font-medium text-eco-primary">
              <Shield className="w-3.5 h-3.5 text-eco-primary" />
              <span>Transparent Disclosures Active</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-eco-muted gap-4">
          <p>© {new Date().getFullYear()} E-Cycle. Built with care for sustainable cities and communities.</p>
          <div className="flex items-center gap-6">
            <span>Inter font & Eco Minimal system</span>
            <span className="flex items-center gap-1 text-eco-text font-medium">
              Made with <Heart className="w-3 h-3 text-red-500 fill-red-500 inline" /> for SDG 11 & 12
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
