'use client';

import React from 'react';
import { User } from '../lib/api';
import { Shield, Search, LogOut, User as UserIcon } from 'lucide-react';

interface HeaderProps {
  user: User | null;
  onOpenLookup: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onOpenLookup, onLogout }) => {
  return (
    <header className="glass-card mb-8 p-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              Arogya Spam Sentinel
            </h1>
            <p className="text-xs text-slate-400 font-mono">Spam Call Reporting & Real-time Aggregation Platform</p>
          </div>
        </div>

        {/* Actions & User Info */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenLookup}
            className="btn-secondary text-sm flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-cyan-400" />
            <span>Check Phone Number</span>
          </button>

          {user && (
            <div className="flex items-center gap-3 pl-3 border-l border-slate-700/60">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden flex items-center justify-center border border-slate-600">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="w-4 h-4 text-slate-300" />
                  )}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-semibold text-slate-200">{user.fullName || user.email}</div>
                  <span className={`badge text-[10px] badge-${user.role}`}>{user.role}</span>
                </div>
              </div>

              <button
                onClick={onLogout}
                className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
