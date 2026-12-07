/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { RecruitmentProvider, useRecruitment } from './context/RecruitmentContext';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { DashboardView } from './components/DashboardView';
import { JobRequisitionsView } from './components/JobRequisitionsView';
import { CandidatesView } from './components/CandidatesView';
import { ApplicationTrackingView } from './components/ApplicationTrackingView';
import { CandidateScreeningView } from './components/CandidateScreeningView';
import { ReportsView } from './components/ReportsView';
import { TestCasesView } from './components/TestCasesView';
import { HelpAboutView } from './components/HelpAboutView';
import { DISCLAIMER_TEXT } from './data/demoData';

const WorkspaceShell: React.FC = () => {
  const { activeTab, setActiveTab } = useRecruitment();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [jobCreateSignal, setJobCreateSignal] = useState(0);
  const [candCreateSignal, setCandCreateSignal] = useState(0);
  const [appCreateSignal, setAppCreateSignal] = useState(0);

  const handleQuickAddJob = () => {
    setActiveTab('requisitions');
    setJobCreateSignal((n) => n + 1);
  };

  const handleQuickAddCandidate = () => {
    setActiveTab('candidates');
    setCandCreateSignal((n) => n + 1);
  };

  const handleHeaderPrimaryAction = () => {
    if (activeTab === 'dashboard') {
      handleQuickAddJob();
    } else if (activeTab === 'requisitions') {
      setJobCreateSignal((n) => n + 1);
    } else if (activeTab === 'candidates') {
      setCandCreateSignal((n) => n + 1);
    } else if (activeTab === 'applications') {
      setAppCreateSignal((n) => n + 1);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120] text-[#101828] dark:text-slate-100">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <TopHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onPrimaryAction={handleHeaderPrimaryAction}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              onQuickAddJob={handleQuickAddJob}
              onQuickAddCandidate={handleQuickAddCandidate}
            />
          )}
          {activeTab === 'requisitions' && (
            <JobRequisitionsView
              createSignal={jobCreateSignal}
              onConsumedCreateSignal={() => setJobCreateSignal(0)}
            />
          )}
          {activeTab === 'candidates' && (
            <CandidatesView
              createSignal={candCreateSignal}
              onConsumedCreateSignal={() => setCandCreateSignal(0)}
            />
          )}
          {activeTab === 'applications' && (
            <ApplicationTrackingView
              createSignal={appCreateSignal}
              onConsumedCreateSignal={() => setAppCreateSignal(0)}
            />
          )}
          {activeTab === 'screening' && <CandidateScreeningView />}
          {activeTab === 'reports' && <ReportsView />}
          {activeTab === 'test-cases' && <TestCasesView />}
          {activeTab === 'help' && <HelpAboutView />}
        </main>

        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 py-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>{DISCLAIMER_TEXT}</span>
            <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
              DEMO DATA · Session Storage Active
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};

const ProtectedRouteGate: React.FC = () => {
  const { user, loading } = useAuth();
  const prevUserUid = useRef<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.history.replaceState(null, '', '/login');
      }
      prevUserUid.current = null;
    } else {
      if (
        typeof window !== 'undefined' &&
        (window.location.pathname === '/login' || prevUserUid.current === null)
      ) {
        window.history.replaceState(null, '', '/dashboard');
      }
      prevUserUid.current = user.uid;
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] text-[#101828] dark:text-slate-100 p-6">
        <div className="w-11 h-11 rounded-xl bg-[#101828] dark:bg-[#2563EB] text-white flex items-center justify-center font-display font-bold text-base shadow-sm mb-4">
          OR
        </div>
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
          <span>Verifying authentication session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <RecruitmentProvider key={user.uid}>
      <WorkspaceShell />
    </RecruitmentProvider>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProtectedRouteGate />
      </AuthProvider>
    </ThemeProvider>
  );
}
