import React from 'react';
import { DISCLAIMER_TEXT } from '../data/demoData';
import { useRecruitment } from '../context/RecruitmentContext';
import { activeFirebaseAuthDomain, activeFirebaseProjectId, isFirebaseConfigured } from '../lib/firebase';

export const HelpAboutView: React.FC = () => {
  const { setActiveTab, resetDemoData } = useRecruitment();

  const modules = [
    {
      name: '1. Job Requisition Management',
      tab: 'requisitions' as const,
      summary:
        'Create, view, edit, search, and filter job vacancies using Job ID, Job Title, Department, Location, Openings, and Job Description.',
    },
    {
      name: '2. Candidate Management',
      tab: 'candidates' as const,
      summary:
        'Register, edit, view, and search candidate profiles with Candidate ID, Name, Email (with duplicate prevention), Qualification, Experience, Skills, and Applied Position.',
    },
    {
      name: '3. Application Tracking',
      tab: 'applications' as const,
      summary:
        'Submit applications linking candidates to job requisitions and track pipeline progression across Applied, Screening, Shortlisted, Interview, Selected, and Rejected.',
    },
    {
      name: '4. Candidate Screening',
      tab: 'screening' as const,
      summary:
        'Evaluate candidate qualifications, skills, and experience directly against job descriptions. Assign or update screening decisions (Recommended, On Hold, Not Suitable) with required rationale.',
    },
    {
      name: '5. Recruitment Reports',
      tab: 'reports' as const,
      summary:
        'Review live charts and summary tables for Applications by Job Position, Candidates by Application Status, and Candidate Recruitment Status Analysis, complete with CSV export.',
    },
  ];

  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : 'your-deployment-domain.vercel.app';

  return (
    <div className="space-y-6 max-w-4xl">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
          About Orane Recruitment Management System
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Orane Recruitment Management System is an interactive enterprise HR prototype designed to
          demonstrate full-cycle talent acquisition workflows. It connects job requisition intake,
          candidate profile management, application pipeline tracking, structured screening
          decisions, and live recruitment analytics within a single unified session model.
        </p>
        <div className="p-4 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
          <span className="font-semibold text-[#2563EB] dark:text-blue-400">Academic Disclaimer: </span>
          {DISCLAIMER_TEXT}
        </div>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[#101828] dark:text-white">
            Firebase Google Authentication &amp; Deployment Setup
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configuration guide for enabling Google Sign-In and deploying to Vercel or custom domains.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-500 dark:text-slate-400">Firebase Auth Status</div>
            <div className="mt-1 font-semibold text-[#101828] dark:text-white">
              {isFirebaseConfigured ? 'Configured & Active' : 'Pending Configuration'}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-500 dark:text-slate-400">Connected Firebase Project</div>
            <div className="mt-1 font-mono text-[#101828] dark:text-white">
              {activeFirebaseProjectId ?? 'Not configured'}
              {activeFirebaseAuthDomain ? ` (${activeFirebaseAuthDomain})` : ''}
            </div>
          </div>
        </div>

        <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
          <li>
            <span className="font-medium text-[#101828] dark:text-white">
              Enable Google Sign-In Provider:
            </span>{' '}
            In the Firebase Console, open <strong>Authentication → Sign-in method</strong>, click{' '}
            <strong>Google</strong>, toggle <strong>Enable</strong>, select a support email, and save.
          </li>
          <li>
            <span className="font-medium text-[#101828] dark:text-white">
              Add Authorized Domains:
            </span>{' '}
            In <strong>Authentication → Settings → Authorized domains</strong>, ensure{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              {currentHost}
            </code>
            , <code className="font-mono text-xs">localhost</code>, and your Vercel production domain
            (e.g., <code className="font-mono text-xs">your-app.vercel.app</code>) are listed.
          </li>
          <li>
            <span className="font-medium text-[#101828] dark:text-white">
              Configure Environment Variables (Vercel):
            </span>{' '}
            Copy the variable names from <code className="font-mono text-xs">.env.example</code> (
            <code className="font-mono text-xs">VITE_FIREBASE_API_KEY</code>,{' '}
            <code className="font-mono text-xs">VITE_FIREBASE_AUTH_DOMAIN</code>,{' '}
            <code className="font-mono text-xs">VITE_FIREBASE_PROJECT_ID</code>,{' '}
            <code className="font-mono text-xs">VITE_FIREBASE_STORAGE_BUCKET</code>,{' '}
            <code className="font-mono text-xs">VITE_FIREBASE_MESSAGING_SENDER_ID</code>,{' '}
            <code className="font-mono text-xs">VITE_FIREBASE_APP_ID</code>) into Vercel Project
            Settings → Environment Variables and redeploy with <code className="font-mono text-xs">npm run build</code>.
          </li>
        </ol>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[#101828] dark:text-white">
            End-to-End Recruiting Workflow Guide
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Follow this sequence to test the connected lifecycle from vacancy creation to final selection:
          </p>
        </div>

        <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
          <li>
            <span className="font-medium text-[#101828] dark:text-white">Create a Job Vacancy:</span> Open Job
            Requisitions and add a new requisition (e.g., <span className="font-mono text-xs">REQ-1006</span>).
          </li>
          <li>
            <span className="font-medium text-[#101828] dark:text-white">Add a Candidate:</span> Open Candidate
            Management, register a candidate with a unique email, and assign the new position.
          </li>
          <li>
            <span className="font-medium text-[#101828] dark:text-white">Submit Application:</span> Click{' '}
            <span className="font-medium">Submit App</span> on the candidate row or use{' '}
            <span className="font-medium">Submit Application</span> inside Application Tracking.
          </li>
          <li>
            <span className="font-medium text-[#101828] dark:text-white">Screen &amp; Shortlist:</span> Open Candidate
            Screening, review qualifications against the job description, enter a screening reason,
            and click <span className="font-medium">Recommend &amp; Shortlist</span>.
          </li>
          <li>
            <span className="font-medium text-[#101828] dark:text-white">Interview &amp; Final Decision:</span> In
            Application Tracking, move the candidate to <span className="font-mono text-xs">Interview</span>{' '}
            and then mark <span className="font-mono text-xs">Selected</span> or{' '}
            <span className="font-mono text-xs">Rejected</span>.
          </li>
          <li>
            <span className="font-medium text-[#101828] dark:text-white">Verify Reports:</span> Open Recruitment
            Reports and Dashboard KPIs to inspect the updated charts and summary totals.
          </li>
        </ol>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-[#101828] dark:text-white">
            System Modules
          </h3>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {modules.map((mod) => (
            <div
              key={mod.name}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold text-[#101828] dark:text-white">{mod.name}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{mod.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab(mod.tab)}
                className="px-3 py-1.5 text-xs font-medium text-[#2563EB] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/60 whitespace-nowrap self-start sm:self-center"
              >
                Open Module
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#101828] dark:text-white">
            Session Storage &amp; Synthetic Demo Data
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            All changes are persisted during your browser session. Sample records are labelled{' '}
            <span className="font-mono font-semibold text-[#2563EB] dark:text-blue-400">DEMO DATA</span> and include 5
            job requisitions and 22 synthetic candidates.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
        >
          Restore Default Demo Data
        </button>
      </section>
    </div>
  );
};
