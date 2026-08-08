'use client';

import React, { useState, useEffect } from 'react';
import { api, User } from '../lib/api';
import { ModeratorView } from './ModeratorView';
import { ShieldCheck, UserCheck, ShieldAlert, RefreshCw } from 'lucide-react';

export const AdminView: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await api.getAllUsers();
      setUsers(data);
    } catch (err: any) {
      console.error('Failed to fetch system users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingUserId(userId);
    setMessage(null);
    try {
      await api.updateUserRole(userId, newRole);
      setMessage(`User role updated to '${newRole}' successfully! Enforced dynamically across endpoints.`);
      fetchUsers();
    } catch (err: any) {
      setMessage(`Error: ${err.message || 'Failed to update user role'}`);
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Admin Action Banner */}
      <div className="glass-card p-4 border-l-4 border-l-red-500 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-red-500/10 text-red-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Full System Administrator Access</h3>
            <p className="text-xs text-slate-400">
              You have root permissions including full user management and RBAC role modification.
            </p>
          </div>
        </div>
      </div>

      {/* User Management Panel */}
      <div className="glass-card p-6 border-t-2 border-t-red-500/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">User & Role Management</h2>
            <p className="text-xs text-slate-400">Dynamically update roles (Reporter ➔ Analyst ➔ Moderator ➔ Admin)</p>
          </div>
          <button onClick={fetchUsers} className="btn-secondary text-xs">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Users
          </button>
        </div>

        {message && (
          <div className="p-3 rounded-xl mb-4 bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
            {message}
          </div>
        )}

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading system users...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">User Name</th>
                  <th className="pb-3">Email Address</th>
                  <th className="pb-3">Current Role</th>
                  <th className="pb-3">Joined Date</th>
                  <th className="pb-3 text-right">Modify Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40">
                    <td className="py-3 font-semibold text-slate-200">{u.fullName || 'User'}</td>
                    <td className="py-3 font-mono text-slate-400">{u.email}</td>
                    <td className="py-3">
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                    </td>
                    <td className="py-3 text-slate-500 font-mono">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3 text-right">
                      <select
                        value={u.role}
                        disabled={updatingUserId === u.id}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="py-1 px-2 text-xs rounded-lg border border-slate-700 bg-slate-900 text-slate-200 font-semibold w-36"
                      >
                        <option value="reporter">reporter</option>
                        <option value="analyst">analyst</option>
                        <option value="moderator">moderator</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Include Moderator & Analyst Dashboards below */}
      <ModeratorView />
    </div>
  );
};
