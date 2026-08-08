'use client';

import React, { useState } from 'react';
import { api, NumberStats } from '../lib/api';
import { Search, X, AlertTriangle, ShieldCheck, Phone, Calendar, Users } from 'lucide-react';

interface NumberLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NumberLookupModal: React.FC<NumberLookupModalProps> = ({ isOpen, onClose }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [stats, setStats] = useState<NumberStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) return;

    setLoading(true);
    setError(null);
    setSearched(true);
    setStats(null);

    try {
      const data = await api.getNumberStats(phoneNumber.trim());
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'No spam reports recorded for this number');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.75) {
      return { label: 'HIGH RISK SPAM', color: 'bg-red-500/20 text-red-400 border-red-500/40' };
    } else if (confidence >= 0.4) {
      return { label: 'SUSPECTED SPAM', color: 'bg-amber-500/20 text-amber-400 border-amber-500/40' };
    } else {
      return { label: 'LOW CONFIDENCE', color: 'bg-blue-500/20 text-blue-400 border-blue-500/40' };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="glass-card w-full max-w-lg p-6 relative overflow-hidden border border-slate-700/80">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Live Phone Number Lookup</h3>
            <p className="text-xs text-slate-400">Query real-time database rollups & spam confidence</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Enter phone number (e.g. +18005550199)"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="flex-1"
          />
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 text-center">
            <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-200">No Spam Reports Found</h4>
            <p className="text-xs text-slate-400 mt-1">{error}</p>
          </div>
        )}

        {stats && (
          <div className="space-y-4 animate-fade-in">
            {/* Header stats */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-cyan-400" /> Phone Number
                </div>
                <div className="text-xl font-bold font-mono text-white mt-1">{stats.phoneNumber}</div>
              </div>
              <div className="text-right">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getConfidenceBadge(stats.spamConfidence).color}`}>
                  {getConfidenceBadge(stats.spamConfidence).label}
                </span>
                <div className="text-xs text-slate-400 mt-2">
                  Confidence Score: <strong className="text-cyan-400 font-mono">{(Number(stats.spamConfidence) * 100).toFixed(0)}%</strong>
                </div>
              </div>
            </div>

            {/* Metric grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Total Reports
                </div>
                <div className="text-xl font-bold text-white mt-1">{stats.totalReports}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-purple-400" /> Distinct Reporters
                </div>
                <div className="text-xl font-bold text-white mt-1">{stats.distinctReporters}</div>
              </div>
            </div>

            {/* Category breakdown */}
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60">
              <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Category Rollup Breakdown</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                  <span className="text-slate-400">Robocall:</span> <strong className="text-blue-400 font-mono ml-1">{stats.countRobocall}</strong>
                </div>
                <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                  <span className="text-slate-400">Scam:</span> <strong className="text-red-400 font-mono ml-1">{stats.countScam}</strong>
                </div>
                <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                  <span className="text-slate-400">Telemarketing:</span> <strong className="text-amber-400 font-mono ml-1">{stats.countTelemarketing}</strong>
                </div>
                <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                  <span className="text-slate-400">Phishing:</span> <strong className="text-purple-400 font-mono ml-1">{stats.countPhishing}</strong>
                </div>
                <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                  <span className="text-slate-400">Debt Coll.:</span> <strong className="text-cyan-400 font-mono ml-1">{stats.countDebtCollection}</strong>
                </div>
                <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                  <span className="text-slate-400">Other:</span> <strong className="text-slate-300 font-mono ml-1">{stats.countOther}</strong>
                </div>
              </div>
            </div>

            {/* Timestamps */}
            <div className="text-[11px] text-slate-400 flex justify-between px-1">
              <span>First seen: {stats.firstSeen ? new Date(stats.firstSeen).toLocaleDateString() : 'N/A'}</span>
              <span>Last seen: {stats.lastSeen ? new Date(stats.lastSeen).toLocaleDateString() : 'N/A'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
