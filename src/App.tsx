/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RecruitmentProvider, useRecruitment } from './context/RecruitmentContext';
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

  const handleHeaderPrimaryAction = () => {
    if (activeTab === 'dashboard') {
      setActiveTab('requisitions');
      setJobCreateSignal((n) => n + 1);
    } else if (activeTab === 'requisitions') {
      setJobCreateSignal((n) => n + 1);
    } else if (activeTab === 'candidates') {
      setCandCreateSignal((n) => n + 1);
    } else if (activeTab === 'applications') {
      setAppCreateSignal((n) => n + 1);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-slate-900">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <TopHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onPrimaryAction={handleHeaderPrimaryAction}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && <DashboardView />}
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

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-3 text-xs text-slate-500">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>{DISCLAIMER_TEXT}</span>
            <span className="font-mono text-[11px] text-slate-400 whitespace-nowrap shrink-0">
              DEMO DATA · Session Storage Active
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <RecruitmentProvider>
      <WorkspaceShell />
    </RecruitmentProvider>
  );
}
