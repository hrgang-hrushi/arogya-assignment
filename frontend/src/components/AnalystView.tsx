'use client';

import React, { useState, useEffect } from 'react';
import { api, NumberStats, CategoryStats, SpamReport } from '../lib/api';
import { BarChart3, AlertOctagon, Layers, Phone, Calendar, UserCheck } from 'lucide-react';

export const AnalystView: React.FC = () => {
  const [topNumbers, setTopNumbers] = useState<NumberStats[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [allReports, setAllReports] = useState<SpamReport[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [numbersData, categoriesData, reportsData] = await Promise.all([
        api.getTopNumbers(10),
        api.getCategoryStats(),
        api.getReports(),
      ]);
      setTopNumbers(numbersData);
      setCategoryStats(categoriesData);
      setAllReports(reportsData);
    } catch (err: any) {
      console.error('Error loading analyst dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total System Reports</div>
              <div className="text-3xl font-bold font-mono text-white mt-1">{allReports.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
              <BarChart3 className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Tracked Phone Numbers</div>
              <div className="text-3xl font-bold font-mono text-white mt-1">{topNumbers.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
              <Phone className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 border-l-4 border-l-red-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">High Confidence Spam</div>
              <div className="text-3xl font-bold font-mono text-white mt-1">
                {topNumbers.filter((n) => Number(n.spamConfidence) >= 0.7).length}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-red-500/10 text-red-400">
              <AlertOctagon className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Worst Offending Numbers & Category Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Worst Numbers */}
        <div className="lg:col-span-7 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">Worst Offending Numbers</h2>
              <p className="text-xs text-slate-400">Aggregated via DB triggers in number_stats table</p>
            </div>
            <span className="badge bg-red-500/20 text-red-400 border border-red-500/30">Top Threat Numbers</span>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400">Loading number rollups...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                    <th className="pb-3">Phone Number</th>
                    <th className="pb-3 text-center">Reports</th>
                    <th className="pb-3 text-center">Reporters</th>
                    <th className="pb-3 text-right">Spam Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {topNumbers.map((num) => (
                    <tr key={num.phoneNumber} className="hover:bg-slate-800/40">
                      <td className="py-3 font-mono font-bold text-slate-200">{num.phoneNumber}</td>
                      <td className="py-3 text-center font-mono font-semibold text-white">{num.totalReports}</td>
                      <td className="py-3 text-center text-slate-400">{num.distinctReporters}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="w-16 h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-500 to-red-500"
                              style={{ width: `${Math.min(100, Number(num.spamConfidence) * 100)}%` }}
                            ></div>
                          </div>
                          <span className="font-mono font-bold text-red-400">{(Number(num.spamConfidence) * 100).toFixed(0)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Category Rollup */}
        <div className="lg:col-span-5 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">Category Breakdown</h2>
              <p className="text-xs text-slate-400">Category aggregate rollups from category_stats</p>
            </div>
            <Layers className="w-5 h-5 text-cyan-400" />
          </div>

          <div className="space-y-3">
            {categoryStats.map((cat) => (
              <div key={cat.category} className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className={`badge badge-${cat.category}`}>{cat.category}</span>
                  <div className="text-[11px] text-slate-400 mt-1">{cat.distinctNumbers} distinct numbers</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold font-mono text-white">{cat.totalReports}</div>
                  <div className="text-[10px] text-slate-500">total reports</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System-Wide Reports Feed */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold text-white mb-4">System-Wide Spam Reports Feed</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="pb-3">Reporter</th>
                <th className="pb-3">Phone Number</th>
                <th className="pb-3">Category Tag</th>
                <th className="pb-3">Notes</th>
                <th className="pb-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {allReports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-800/40">
                  <td className="py-3 text-slate-300">
                    {report.reporter?.profile?.fullName || report.reporter?.email || 'Anonymous'}
                  </td>
                  <td className="py-3 font-mono font-semibold text-white">{report.phoneNumber}</td>
                  <td className="py-3">
                    <span className={`badge badge-${report.category}`}>{report.category}</span>
                  </td>
                  <td className="py-3 text-slate-400 max-w-xs truncate">{report.notes || '—'}</td>
                  <td className="py-3 text-slate-500 font-mono">{new Date(report.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
