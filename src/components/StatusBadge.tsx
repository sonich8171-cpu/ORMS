import React from 'react';
import { ApplicationStatus, ScreeningDecision } from '../types/recruitment';

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Applied:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  Screening:
    'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  Shortlisted:
    'bg-blue-50 text-[#2563EB] border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  Interview:
    'bg-violet-50 text-[#7C3AED] border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
  Selected:
    'bg-emerald-50 text-[#059669] border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  Rejected:
    'bg-rose-50 text-[#E11D48] border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
};

const SCREENING_STYLES: Record<ScreeningDecision, string> = {
  Pending:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  Recommended:
    'bg-emerald-50 text-[#059669] border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  'On Hold':
    'bg-amber-50 text-[#D97706] border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  'Not Suitable':
    'bg-rose-50 text-[#E11D48] border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
};

export const ApplicationStatusTag: React.FC<{ status: ApplicationStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border whitespace-nowrap ${STATUS_STYLES[status]}`}
  >
    {status}
  </span>
);

export const ScreeningDecisionTag: React.FC<{ decision: ScreeningDecision }> = ({ decision }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border whitespace-nowrap ${SCREENING_STYLES[decision]}`}
  >
    {decision}
  </span>
);

export const DemoDataMarker: React.FC<{ isDemo: boolean }> = ({ isDemo }) => {
  if (!isDemo) return null;
  return (
    <span className="inline-block font-mono text-[10px] font-semibold tracking-wider text-[#2563EB] dark:text-blue-300 bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 px-1.5 py-0.5 rounded whitespace-nowrap">
      DEMO DATA
    </span>
  );
};
