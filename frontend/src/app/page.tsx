'use client';

import React, { useState, useEffect } from 'react';
import { api, User } from '../lib/api';
import { Header } from '../components/Header';
import { RoleSwitcher } from '../components/RoleSwitcher';
import { ReporterView } from '../components/ReporterView';
import { AnalystView } from '../components/AnalystView';
import { ModeratorView } from '../components/ModeratorView';
import { AdminView } from '../components/AdminView';
import { NumberLookupModal } from '../components/NumberLookupModal';
import { Shield, KeyRound, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLookupOpen, setIsLookupOpen] = useState<boolean>(false);

  // Default initial login as reporter
  const defaultEmail = 'reporter@arogya.com';

  const loginAsEmail = async (email: string) => {
    setIsLoading(true);
    try {
      // Default seed password for all test users: password123
      const res = await api.login(email, 'password123');
      setCurrentUser(res.user);
    } catch (err: any) {
      console.error('Failed to log in as', email, err);
      // Fallback if token stored
      try {
        const me = await api.getMe();
        setCurrentUser(me);
      } catch (e) {
        setCurrentUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loginAsEmail(defaultEmail);
  }, []);

  const handleLogout = () => {
    api.setToken(null);
    setCurrentUser(null);
  };

  return (
    <div>
      <Header
        user={currentUser}
        onOpenLookup={() => setIsLookupOpen(true)}
        onLogout={handleLogout}
      />

      <RoleSwitcher
        currentUser={currentUser}
        onSwitchRole={loginAsEmail}
        isLoading={isLoading}
      />

      {isLoading ? (
        <div className="glass-card p-12 text-center text-slate-400 font-mono text-sm">
          Authenticating JWT token & initializing view...
        </div>
      ) : !currentUser ? (
        <div className="glass-card p-12 text-center max-w-md mx-auto">
          <Shield className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-bounce" />
          <h2 className="text-xl font-bold text-white mb-2">Welcome to Arogya Spam Sentinel</h2>
          <p className="text-xs text-slate-400 mb-6">
            Click any role persona button in the header bar above to test the RBAC capabilities instantly.
          </p>
          <button
            onClick={() => loginAsEmail(defaultEmail)}
            className="btn-primary w-full justify-center text-xs"
          >
            <span>Log In as Default Reporter</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div>
          {currentUser.role === 'reporter' && <ReporterView />}
          {currentUser.role === 'analyst' && <AnalystView />}
          {currentUser.role === 'moderator' && <ModeratorView />}
          {currentUser.role === 'admin' && <AdminView />}
        </div>
      )}

      <NumberLookupModal
        isOpen={isLookupOpen}
        onClose={() => setIsLookupOpen(false)}
      />
    </div>
  );
}
