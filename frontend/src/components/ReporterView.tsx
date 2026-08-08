'use client';

import React, { useState, useEffect } from 'react';
import { api, SpamReport } from '../lib/api';
import { Send, PhoneCall, AlertCircle, Clock, FileText, CheckCircle2 } from 'lucide-react';

export const ReporterView: React.FC = () => {
  const [reports, setReports] = useState<SpamReport[]>([]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [category, setCategory] = useState('robocall');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchReports = async () => {
    try {
      setIsLoading(true);
      const data = await api.getReports();
      setReports(data);
    } catch (err: any) {
      console.error('Failed to fetch reports', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      await api.submitReport({
        phoneNumber: phoneNumber.trim(),
        category,
        notes: notes.trim() || undefined,
      });

      setMessage({ type: 'success', text: 'Spam call report submitted successfully! DB triggers updated stats live.' });
      setPhoneNumber('');
      setNotes('');
      setCategory('robocall');
      fetchReports();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to submit spam report' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Submit Form */}
      <div className="lg:col-span-5">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Report a Spam Call</h2>
              <p className="text-xs text-slate-400">Upload phone number & manual category tag</p>
            </div>
          </div>

          {message && (
            <div
              className={`p-4 rounded-xl mb-6 text-xs flex items-center gap-3 border ${
                message.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-300'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Phone Number <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. +18005550199"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Category Tag <span className="text-red-400">*</span>
              </label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="robocall">Robocall (Automated message)</option>
                <option value="scam">Scam / Fraud</option>
                <option value="telemarketing">Telemarketing</option>
                <option value="phishing">Phishing / Impersonation</option>
                <option value="debt_collection">Debt Collection</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Optional Notes
              </label>
              <textarea
                rows={3}
                placeholder="Describe caller claims, recorded message details, or impersonations..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center">
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting Report...' : 'Submit Spam Report'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Reporter's History */}
      <div className="lg:col-span-7">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">My Submitted Reports</h2>
              <p className="text-xs text-slate-400">RBAC Enforcement: Reporters view only their own history</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700">
              {reports.length} Reports
            </span>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs">Loading report history...</div>
          ) : reports.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs border border-dashed border-slate-800 rounded-xl">
              No reports submitted yet. Use the form to submit your first report.
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div key={report.id} className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-white">{report.phoneNumber}</span>
                      <span className={`badge badge-${report.category}`}>{report.category}</span>
                      {report.isInvalid && (
                        <span className="badge bg-red-500/20 text-red-400 border border-red-500/40">FLAGGED INVALID</span>
                      )}
                    </div>
                    {report.notes && (
                      <p className="text-xs text-slate-300 mt-2 flex items-start gap-1">
                        <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                        <span>{report.notes}</span>
                      </p>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 flex items-center gap-1 shrink-0 font-mono">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{new Date(report.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
