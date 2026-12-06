import React from 'react';
import { DISCLAIMER_TEXT } from '../data/demoData';
import { useRecruitment } from '../context/RecruitmentContext';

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
        'Review live charts and summary tables for Applications by Job Position and Candidates by Application Status, complete with CSV export.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          About Orane Recruitment Management System
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Orane Recruitment Management System is an interactive enterprise HR prototype designed to
          demonstrate full-cycle talent acquisition workflows. It connects job requisition intake,
          candidate profile management, application pipeline tracking, structured screening
          decisions, and live recruitment analytics within a single unified session model.
        </p>
        <div className="p-4 rounded-md bg-[#EFF6FF] border border-blue-200 text-xs text-slate-800 leading-relaxed">
          <span className="font-semibold text-[#0B57D0]">Academic Disclaimer: </span>
          {DISCLAIMER_TEXT}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            End-to-End Recruiting Workflow Guide
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Follow this sequence to test the connected lifecycle from vacancy creation to final selection:
          </p>
        </div>

        <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
          <li>
            <span className="font-medium text-slate-900">Create a Job Vacancy:</span> Open Job
            Requisitions and add a new requisition (e.g., <span className="font-mono text-xs">REQ-1006</span>).
          </li>
          <li>
            <span className="font-medium text-slate-900">Add a Candidate:</span> Open Candidate
            Management, register a candidate with a unique email, and assign the new position.
          </li>
          <li>
            <span className="font-medium text-slate-900">Submit Application:</span> Click{' '}
            <span className="font-medium">Submit App</span> on the candidate row or use{' '}
            <span className="font-medium">Submit Application</span> inside Application Tracking.
          </li>
          <li>
            <span className="font-medium text-slate-900">Screen &amp; Shortlist:</span> Open Candidate
            Screening, review qualifications against the job description, enter a screening reason,
            and click <span className="font-medium">Recommend &amp; Shortlist</span>.
          </li>
          <li>
            <span className="font-medium text-slate-900">Interview &amp; Final Decision:</span> In
            Application Tracking, move the candidate to <span className="font-mono text-xs">Interview</span>{' '}
            and then mark <span className="font-mono text-xs">Selected</span> or{' '}
            <span className="font-mono text-xs">Rejected</span>.
          </li>
          <li>
            <span className="font-medium text-slate-900">Verify Reports:</span> Open Recruitment
            Reports and Dashboard KPIs to inspect the updated charts and summary totals.
          </li>
        </ol>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            System Modules
          </h3>
        </div>
        <div className="divide-y divide-slate-200">
          {modules.map((mod) => (
            <div
              key={mod.name}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900">{mod.name}</div>
                <p className="text-xs text-slate-600 mt-1">{mod.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab(mod.tab)}
                className="px-3 py-1.5 text-xs font-medium text-[#0B57D0] bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 whitespace-nowrap self-start sm:self-center"
              >
                Open Module
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Session Storage &amp; Synthetic Demo Data
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            All changes are persisted during your browser session. Sample records are labelled{' '}
            <span className="font-mono font-semibold text-blue-700">DEMO DATA</span> and include 5
            job requisitions and 22 synthetic candidates.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          Restore Default Demo Data
        </button>
      </section>
    </div>
  );
};
