'use client';

import React, { useState, useEffect } from 'react';
import { api, SpamReport } from '../lib/api';
import { AnalystView } from './AnalystView';
import { Edit3, CheckCircle, AlertTriangle, RefreshCw, X, ShieldAlert } from 'lucide-react';

export const ModeratorView: React.FC = () => {
  const [reports, setReports] = useState<SpamReport[]>([]);
  const [editingReport, setEditingReport] = useState<SpamReport | null>(null);
  const [newCategory, setNewCategory] = useState<string>('robocall');
  const [isInvalid, setIsInvalid] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchReports = async () => {
    try {
      const data = await api.getReports();
      setReports(data);
    } catch (err: any) {
      console.error('Error fetching reports for moderator', err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const openReclassifyModal = (report: SpamReport) => {
    setEditingReport(report);
    setNewCategory(report.category);
    setIsInvalid(report.isInvalid);
    setStatusMessage(null);
  };

  const handleReclassifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReport) return;

    setIsSubmitting(true);
    try {
      await api.reclassifyReport(editingReport.id, {
        category: newCategory,
        isInvalid,
      });

      setStatusMessage('Report reclassified! PostgreSQL trigger updated number_stats & category_stats live in DB.');
      setTimeout(() => {
        setEditingReport(null);
        fetchReports();
      }, 1200);
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message || 'Failed to reclassify report'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Moderator Action Banner */}
      <div className="glass-card p-4 border-l-4 border-l-amber-500 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Moderator Permissions Enabled</h3>
            <p className="text-xs text-slate-400">
              You can reclassify call categories or mark false reports invalid. Postgres triggers adjust counts in real-time.
            </p>
          </div>
        </div>
      </div>

      {/* Aggregate Dashboards */}
      <AnalystView />

      {/* Moderator Reclassification Feed */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">Moderation & Reclassification Console</h2>
            <p className="text-xs text-slate-400">Reclassify misclassified reports or mark invalid submissions</p>
          </div>
          <button onClick={fetchReports} className="btn-secondary text-xs">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Reports
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="pb-3">Reporter</th>
                <th className="pb-3">Phone Number</th>
                <th className="pb-3">Current Category</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Notes</th>
                <th className="pb-3 text-right">Moderator Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-800/40">
                  <td className="py-3 text-slate-300">
                    {report.reporter?.profile?.fullName || report.reporter?.email || 'Anonymous'}
                  </td>
                  <td className="py-3 font-mono font-bold text-white">{report.phoneNumber}</td>
                  <td className="py-3">
                    <span className={`badge badge-${report.category}`}>{report.category}</span>
                  </td>
                  <td className="py-3">
                    {report.isInvalid ? (
                      <span className="badge bg-red-500/20 text-red-400 border border-red-500/40">Invalid</span>
                    ) : (
                      <span className="badge bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">Valid</span>
                    )}
                  </td>
                  <td className="py-3 text-slate-400 max-w-xs truncate">{report.notes || '—'}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => openReclassifyModal(report)}
                      className="btn-secondary text-xs py-1 px-3 border-amber-500/40 hover:bg-amber-500/10 text-amber-300"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Reclassify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reclassify Modal */}
      {editingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <div className="glass-card w-full max-w-md p-6 relative border border-slate-700">
            <button
              onClick={() => setEditingReport(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">Reclassify Spam Report</h3>
            <p className="text-xs text-slate-400 mb-4 font-mono">ID: {editingReport.id.substring(0, 8)}...</p>

            {statusMessage && (
              <div className="p-3 rounded-xl mb-4 bg-blue-500/10 border border-blue-500/30 text-xs text-blue-300">
                {statusMessage}
              </div>
            )}

            <form onSubmit={handleReclassifySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Target Phone Number
                </label>
                <input type="text" readOnly value={editingReport.phoneNumber} className="font-mono bg-slate-900 text-slate-400" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  New Category Tag
                </label>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                  <option value="robocall">Robocall</option>
                  <option value="scam">Scam</option>
                  <option value="telemarketing">Telemarketing</option>
                  <option value="phishing">Phishing</option>
                  <option value="debt_collection">Debt Collection</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <input
                  type="checkbox"
                  id="isInvalid"
                  checked={isInvalid}
                  onChange={(e) => setIsInvalid(e.target.checked)}
                  className="w-4 h-4 rounded text-red-500"
                />
                <label htmlFor="isInvalid" className="text-xs font-semibold text-slate-300 cursor-pointer">
                  Mark as Invalid Report (Excludes counts from rollups)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingReport(null)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="btn-primary text-xs">
                  {isSubmitting ? 'Saving Changes...' : 'Confirm Reclassification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
