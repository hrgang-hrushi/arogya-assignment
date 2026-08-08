'use client';

import React from 'react';
import { User } from '../lib/api';

interface RoleSwitcherProps {
  currentUser: User | null;
  onSwitchRole: (email: string) => void;
  isLoading: boolean;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ currentUser, onSwitchRole, isLoading }) => {
  const roles = [
    { name: 'Reporter', email: 'reporter@arogya.com', color: 'badge-reporter', desc: 'Can submit & view own reports' },
    { name: 'Analyst', email: 'analyst@arogya.com', color: 'badge-analyst', desc: 'Can view all reports & aggregate dashboards' },
    { name: 'Moderator', email: 'moderator@arogya.com', color: 'badge-moderator', desc: 'Can reclassify categories & flag invalid' },
    { name: 'Admin', email: 'admin@arogya.com', color: 'badge-admin', desc: 'Full access including user role management' },
  ];

  return (
    <div className="glass-card p-4 mb-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">RBAC Live Persona Switcher</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Click any role to test dynamic NestJS backend authorization without manually logging out.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {roles.map((r) => {
            const isActive = currentUser?.email === r.email;
            return (
              <button
                key={r.email}
                onClick={() => onSwitchRole(r.email)}
                disabled={isLoading}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                  isActive
                    ? 'bg-blue-600/30 border-2 border-blue-500 text-white shadow-lg shadow-blue-500/20'
                    : 'bg-slate-800/60 border border-slate-700/60 text-slate-300 hover:bg-slate-700/60'
                }`}
                title={r.desc}
              >
                <span className={`badge ${r.color}`}>{r.name}</span>
                {isActive && <span className="text-[10px] text-blue-400 font-mono">(Active)</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
