import React from 'react';
import { ApplicationStatus, ScreeningDecision } from '../types/recruitment';

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Applied: 'bg-slate-100 text-slate-700 border-slate-200',
  Screening: 'bg-sky-50 text-sky-800 border-sky-200',
  Shortlisted: 'bg-blue-50 text-blue-800 border-blue-200',
  Interview: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Selected: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
};

const SCREENING_STYLES: Record<ScreeningDecision, string> = {
  Pending: 'bg-slate-100 text-slate-600 border-slate-200',
  Recommended: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'On Hold': 'bg-amber-50 text-amber-800 border-amber-200',
  'Not Suitable': 'bg-rose-50 text-rose-800 border-rose-200',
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
    <span className="inline-block font-mono text-[10px] font-semibold tracking-wider text-blue-700 bg-blue-50/70 border border-blue-200 px-1.5 py-0.5 rounded whitespace-nowrap">
      DEMO DATA
    </span>
  );
};
